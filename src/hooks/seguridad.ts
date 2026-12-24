// Cuenta activa, inicios y cierres de sesión, intentos fallidos y cambios en los usuarios.

import {
  APIError,
  AuthenticationError,
  LockedAuth,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionAfterErrorHook,
  type CollectionAfterLoginHook,
  type CollectionAfterLogoutHook,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeLoginHook,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { roles } from '../access/roles'
import { env } from '../env'
import { guardarActividad, nombrePersona, origenDe, registrar, type Metodo, type Origen } from '../lib/actividad'
import { claveIP, crearLimitador } from '../lib/antispam'
import { trasConfirmar } from '../lib/correo'
import { cookieDispositivo, programarAcceso } from '../lib/dispositivos'

export const mensajeCuentaInactiva =
  'Tu cuenta está desactivada. Pide ayuda a un administrador. / Your account is disabled. Ask an administrator for help.'

type Usuario = { activo?: boolean | null; email?: string; id: number; nombre?: string; rol?: string }

// Un fallo al preparar el registro nunca debe impedir la acción.
const sinFallar = async (req: PayloadRequest, tarea: () => Promise<void> | void): Promise<void> => {
  try {
    await tarea()
  } catch (error) {
    req.payload.logger.error({ msg: 'No se pudo anotar la actividad', nombreError: (error as Error)?.name ?? null })
  }
}

/** Vale para contraseña, restablecerla y Google: todos pasan por beforeLogin. */
export const exigirCuentaActiva: CollectionBeforeLoginHook = ({ user }) => {
  if ((user as Usuario).activo === false) throw new APIError(mensajeCuentaInactiva, 401, null, true)
  return user
}

export const alEntrar: CollectionAfterLoginHook = async ({ req, user }) => {
  await sinFallar(req, async () => {
    const u = user as Usuario
    const metodo: Metodo = req.context.metodoAcceso === 'google' ? 'google' : 'contrasena'
    const headers = req.headers ?? new Headers()
    const { cookie, valor } = cookieDispositivo(headers, req.payload.config.cookiePrefix)
    // Payload agrega estas cabeceras a la respuesta de la API REST.
    req.responseHeaders ??= new Headers()
    req.responseHeaders.append('Set-Cookie', cookie)
    programarAcceso(req.payload, await req.transactionID, {
      ...origenDe(headers),
      email: u.email ?? '',
      fecha: new Date(),
      metodo,
      nombre: u.nombre ?? '',
      usuario: u.id,
      valor,
    })
  })
  return user
}

export const alSalir: CollectionAfterLogoutHook = async ({ req }) => {
  await sinFallar(req, async () => {
    const u = req.user as unknown as Usuario | null
    if (!u) return
    registrar(req.payload, await req.transactionID, {
      ...origenDe(req.headers),
      evento: 'salida',
      persona: nombrePersona(u),
      usuario: u.id,
    })
  })
}

// --------------------------------------------------------------------------------------------
// Intentos fallidos con contraseña
// --------------------------------------------------------------------------------------------

// Cualquiera puede provocar intentos fallidos: se limita cuántos se anotan para que no se pueda
// llenar la base de datos.
const global_ = globalThis as typeof globalThis & { __fallos?: ReturnType<typeof crearLimitador> }
const limiteAnotaciones = (global_.__fallos ??= crearLimitador({ maximo: 60, ventanaMs: 60 * 60 * 1000 }))

export function permitirAnotarFallo(origen: Origen): boolean {
  return limiteAnotaciones.permitir(origen.ip ? claveIP(origen.ip, env.payloadSecret) : 'desconocida')
}

async function anotarFallo(payload: Payload, origen: Origen, email: string, motivo: string): Promise<void> {
  const u = email
    ? ((
        await payload.find({
          collection: 'users',
          depth: 0,
          limit: 1,
          overrideAccess: true,
          showHiddenFields: true,
          where: { email: { equals: email } },
        })
      ).docs[0] as (Usuario & { lockUntil?: null | string }) | undefined)
    : undefined
  // Si la cuenta no existe, el correo tecleado no se guarda (podría ser cualquier cosa, incluso
  // una contraseña escrita en el campo equivocado).
  const comun = {
    ...origen,
    metodo: 'contrasena' as const,
    persona: u ? nombrePersona(u) : 'Cuenta no registrada',
    usuario: u?.id ?? null,
  }
  if (permitirAnotarFallo(origen)) await guardarActividad(payload, { ...comun, detalle: motivo, evento: 'acceso-fallido' })

  // El bloqueo se anota una sola vez por periodo de bloqueo.
  const hasta = u?.lockUntil ? new Date(u.lockUntil).getTime() : 0
  if (!u || hasta <= Date.now()) return
  const desde = new Date(hasta - payload.collections.users.config.auth.lockTime - 1000).toISOString()
  const { totalDocs } = await payload.count({
    collection: 'registro-actividad',
    overrideAccess: true,
    where: { and: [{ evento: { equals: 'bloqueo' } }, { usuario: { equals: u.id } }, { createdAt: { greater_than: desde } }] },
  })
  if (totalDocs === 0) await guardarActividad(payload, { ...comun, evento: 'bloqueo' })
}

export const alFallar: CollectionAfterErrorHook = async ({ error, req }) => {
  await sinFallar(req, () => {
    if (!req.url || !new URL(req.url).pathname.replace(/\/+$/, '').endsWith('/users/login')) return
    let motivo: string
    if (error instanceof LockedAuth) motivo = 'Cuenta bloqueada'
    else if (error instanceof AuthenticationError) motivo = 'Correo o contraseña incorrectos'
    else if (error.message === mensajeCuentaInactiva) motivo = 'Cuenta desactivada'
    else return
    const correo = (req.data as { email?: unknown } | undefined)?.email
    const email = typeof correo === 'string' ? correo.toLowerCase().trim() : ''
    const origen = origenDe(req.headers)
    trasConfirmar(req.payload, undefined, () => anotarFallo(req.payload, origen, email, motivo))
  })
}

// --------------------------------------------------------------------------------------------
// Cambios en usuarios
// --------------------------------------------------------------------------------------------

const nombreRol = (valor: unknown) => roles.find((r) => r.value === valor)?.label.es ?? String(valor ?? '')

const actorDe = (req: PayloadRequest) => (req.user ? `Por ${nombrePersona(req.user as unknown as Usuario)}` : null)

export const anotarCambiosUsuario: CollectionAfterChangeHook = async ({ doc, operation, previousDoc, req }) => {
  await sinFallar(req, async () => {
    const transaccion = await req.transactionID
    const base = { ...origenDe(req.headers), persona: nombrePersona(doc), usuario: doc.id as number }
    const por = actorDe(req)
    const anotar = (evento: Parameters<typeof registrar>[2]['evento'], detalle?: string | null) =>
      registrar(req.payload, transaccion, { ...base, detalle: [detalle, por].filter(Boolean).join('. '), evento })

    if (operation === 'create') return anotar('usuario-alta', `Rol: ${nombreRol(doc.rol)}`)
    if (previousDoc.rol && doc.rol !== previousDoc.rol) {
      anotar('rol-cambiado', `${nombreRol(previousDoc.rol)} → ${nombreRol(doc.rol)}`)
    }
    if ((previousDoc.activo === false) !== (doc.activo === false)) {
      anotar(doc.activo === false ? 'cuenta-desactivada' : 'cuenta-activada')
    }
    if (req.context.googleDesvinculado === doc.id) anotar('google-desvinculado')
  })
  return doc
}

export const olvidarDispositivos: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({ collection: 'dispositivos', overrideAccess: true, req, where: { usuario: { equals: id } } })
}

export const anotarBaja: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await sinFallar(req, async () => {
    registrar(req.payload, await req.transactionID, {
      ...origenDe(req.headers),
      detalle: actorDe(req),
      evento: 'usuario-baja',
      persona: nombrePersona(doc),
    })
  })
  return doc
}
