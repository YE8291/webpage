// Registro de actividad: quién entró, quién falló y quién cambió qué. Reglas:
// - Se escribe en segundo plano, después de confirmarse la transacción de la acción y fuera de
//   ella: si falla, la acción no se entera (y en PostgreSQL una consulta fallida dentro de la
//   transacción la habría abortado).
// - Se purga lo que tenga más de 180 días.

import type { Payload } from 'payload'

import { env } from '../env'
import { obtenerIP } from './antispam'
import { enUnaLinea, trasConfirmar } from './correo'
import { describirNavegador } from './navegador'

export const diasDeRegistro = 180

export const eventos = [
  { label: { es: 'Inicio de sesión', en: 'Signed in' }, value: 'acceso' },
  { label: { es: 'Intento fallido', en: 'Failed attempt' }, value: 'acceso-fallido' },
  { label: { es: 'Cuenta bloqueada por intentos', en: 'Account locked after attempts' }, value: 'bloqueo' },
  { label: { es: 'Acceso con Google denegado', en: 'Google sign-in denied' }, value: 'google-denegado' },
  { label: { es: 'Cierre de sesión', en: 'Signed out' }, value: 'salida' },
  { label: { es: 'Dispositivo nuevo', en: 'New device' }, value: 'dispositivo-nuevo' },
  { label: { es: 'Publicó contenido', en: 'Published content' }, value: 'publicar' },
  { label: { es: 'Despublicó contenido', en: 'Unpublished content' }, value: 'despublicar' },
  { label: { es: 'Envió a la papelera', en: 'Moved to trash' }, value: 'papelera' },
  { label: { es: 'Borró definitivamente', en: 'Deleted permanently' }, value: 'borrar' },
  { label: { es: 'Alta de usuario', en: 'User created' }, value: 'usuario-alta' },
  { label: { es: 'Baja de usuario', en: 'User deleted' }, value: 'usuario-baja' },
  { label: { es: 'Cambio de rol', en: 'Role changed' }, value: 'rol-cambiado' },
  { label: { es: 'Cuenta activada', en: 'Account enabled' }, value: 'cuenta-activada' },
  { label: { es: 'Cuenta desactivada', en: 'Account disabled' }, value: 'cuenta-desactivada' },
  { label: { es: 'Google vinculado', en: 'Google linked' }, value: 'google-vinculado' },
  { label: { es: 'Google desvinculado', en: 'Google unlinked' }, value: 'google-desvinculado' },
] as const

export type Evento = (typeof eventos)[number]['value']
export type Metodo = 'contrasena' | 'google'

export const nombresMetodo: Record<Metodo, string> = { contrasena: 'Contraseña', google: 'Google' }

/** De dónde viene la petición: IP (solo si se conoce por un proxy de confianza) y navegador. */
export type Origen = { ip: string | null; navegador: string | null; sistema: string | null }

export function origenDe(headers: Headers | null | undefined): Origen {
  if (!headers) return { ip: null, navegador: null, sistema: null }
  const ua = headers.get('user-agent')
  return {
    ip: obtenerIP(headers, env.proxyConfiable),
    ...(ua ? describirNavegador(ua) : { navegador: null, sistema: null }),
  }
}

export type Entrada = Origen & {
  detalle?: string | null
  evento: Evento
  metodo?: Metodo | null
  /** A quién se refiere, en texto: se conserva aunque se borre la cuenta. */
  persona?: string | null
  usuario?: number | null
}

export const nombrePersona = (u: { email?: null | string; nombre?: null | string }): string =>
  u.nombre && u.email ? `${u.nombre} (${u.email})` : (u.nombre || u.email || 'Sin nombre')

/** Guarda la entrada ahora. Nunca lanza. */
export async function guardarActividad(payload: Payload, entrada: Entrada): Promise<void> {
  try {
    await payload.create({
      collection: 'registro-actividad',
      data: {
        ...entrada,
        detalle: entrada.detalle ? enUnaLinea(entrada.detalle, 300) : null,
        persona: entrada.persona ? enUnaLinea(entrada.persona, 200) : null,
      },
      overrideAccess: true,
    })
  } catch (error) {
    payload.logger.error({ msg: 'No se pudo anotar en el registro de actividad', nombreError: (error as Error)?.name ?? null })
  }
}

/** Anota en segundo plano cuando se confirme la transacción (o ya, si no hay ninguna). */
export function registrar(payload: Payload, transaccion: number | string | undefined, entrada: Entrada): void {
  trasConfirmar(payload, transaccion, () => guardarActividad(payload, entrada))
}

export async function purgarActividad(payload: Payload, ahora = Date.now()): Promise<void> {
  const limite = new Date(ahora - diasDeRegistro * 24 * 60 * 60 * 1000).toISOString()
  await payload.db.deleteMany({ collection: 'registro-actividad', where: { createdAt: { less_than: limite } } })
  // Los dispositivos que no se han usado en ese plazo también se olvidan.
  await payload.db.deleteMany({ collection: 'dispositivos', where: { ultimoAcceso: { less_than: limite } } })
}
