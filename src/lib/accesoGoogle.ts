// Inicio de sesión con Google (OpenID Connect, flujo de código con PKCE) para cuentas que un
// administrador ya dio de alta. Nunca crea usuarios. Rutas:
//   GET /auth/google           -> a Google
//   GET /auth/google/callback  <- de Google (URI de redirección)

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

import { createRemoteJWKSet, jwtVerify, SignJWT, type JWTPayload } from 'jose'
import {
  commitTransaction,
  createLocalReq,
  getFieldsToSign,
  initTransaction,
  jwtSign,
  killTransaction,
  resetLoginAttempts,
  type Payload,
} from 'payload'
import { addSessionToUser, generateCookie, generatePayloadCookie, parseCookies } from 'payload/shared'

import { env, useSecureCookies } from '../env'
import { guardarActividad, nombrePersona, origenDe, type Origen } from './actividad'
import { destinoSeguro, type CodigoGoogle } from './accesoGoogleComun'
import { claveIP, crearLimitador, obtenerIP } from './antispam'
import { trasConfirmar } from './correo'
import type { ConfigGoogle } from './googleConfig'
import { permitirAnotarFallo } from '../hooks/seguridad'

export const rutaRetorno = '/auth/google/callback'
export const cookieEstado = 'yellow-google'
const vigenciaSegundos = 10 * 60

export const limitesGoogle = { maximo: 30, ventanaMs: 15 * 60 * 1000 } as const
const limiteSinIP = { maximo: 200, ventanaMs: 15 * 60 * 1000 } as const

type Memoria = {
  jwks: Map<string, ReturnType<typeof createRemoteJWKSet>>
  limites: Record<'inicio' | 'retorno', ReturnType<typeof crearLimitador>>
  sinIP: ReturnType<typeof crearLimitador>
  /** state ya usados -> cuándo dejan de importar. */
  usados: Map<string, number>
}
const global_ = globalThis as typeof globalThis & { __google?: Memoria }
const memoria: Memoria = (global_.__google ??= {
  jwks: new Map(),
  limites: { inicio: crearLimitador(limitesGoogle), retorno: crearLimitador(limitesGoogle) },
  sinIP: crearLimitador(limiteSinIP),
  usados: new Map(),
})

const aleatorio = () => randomBytes(32).toString('base64url')

// Clave distinta de la de las sesiones: esta cookie nunca puede pasar por un token de sesión.
const claveEstado = () => createHmac('sha256', env.payloadSecret).update('google-estado').digest()

const ponerCookieEstado = (valor: string, segundos: number): string =>
  generateCookie<false>({
    name: cookieEstado,
    httpOnly: true,
    maxAge: segundos || undefined,
    expires: segundos ? undefined : new Date(0),
    path: '/auth/google',
    returnCookieAsObject: false,
    sameSite: 'Lax',
    secure: useSecureCookies,
    value: valor,
  })

const redirigir = (destino: string, cookies: string[] = []): Response => {
  const headers = new Headers({ 'Cache-Control': 'no-store', Location: destino, 'Referrer-Policy': 'no-referrer' })
  for (const c of cookies) headers.append('Set-Cookie', c)
  return new Response(null, { headers, status: 302 })
}

const aLogin = (codigo: CodigoGoogle, cookies: string[] = []) => redirigir(`/admin/login?google=${codigo}`, cookies)

const apagado = () => new Response('Not Found', { status: 404 })

function permitido(cual: 'inicio' | 'retorno', headers: Headers): boolean {
  const ip = obtenerIP(headers, env.proxyConfiable)
  // Sin IP conocida todas las personas comparten un solo cupo, más amplio.
  if (!ip) return memoria.sinIP.permitir(cual)
  return memoria.limites[cual].permitir(claveIP(ip, env.payloadSecret))
}

export const reiniciarLimitesGoogle = (): void => {
  memoria.limites = { inicio: crearLimitador(limitesGoogle), retorno: crearLimitador(limitesGoogle) }
  memoria.sinIP = crearLimitador(limiteSinIP)
}

const uriRetorno = () => `${env.serverURL}${rutaRetorno}`

export async function iniciarAcceso(request: Request): Promise<Response> {
  const google = env.google
  if (!google) return apagado()
  if (!permitido('inicio', request.headers)) return aLogin('limite')

  const state = aleatorio()
  const nonce = aleatorio()
  const verificador = aleatorio()
  const destino = destinoSeguro(new URL(request.url).searchParams.get('redirect'))
  const firmado = await new SignJWT({ destino, nonce, state, verificador })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${vigenciaSegundos}s`)
    .sign(claveEstado())

  const url = new URL(google.authorizationURL)
  url.search = new URLSearchParams({
    client_id: google.clientId,
    code_challenge: createHash('sha256').update(verificador).digest('base64url'),
    code_challenge_method: 'S256',
    nonce,
    prompt: 'select_account',
    redirect_uri: uriRetorno(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    ...(google.dominios.length === 1 ? { hd: google.dominios[0]! } : {}),
  }).toString()
  return redirigir(url.toString(), [ponerCookieEstado(firmado, vigenciaSegundos)])
}

type Estado = { destino: string; nonce: string; state: string; verificador: string }

async function leerEstado(headers: Headers): Promise<Estado | null> {
  const valor = parseCookies(headers).get(cookieEstado)
  if (!valor) return null
  try {
    const { payload } = await jwtVerify(valor, claveEstado(), { algorithms: ['HS256'] })
    return payload as unknown as Estado
  } catch {
    return null
  }
}

const iguales = (a: string, b: string): boolean => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** Cada state sirve una sola vez, aunque alguien conserve la cookie. */
function gastar(state: string): boolean {
  const ahora = Date.now()
  for (const [k, hasta] of memoria.usados) if (hasta <= ahora) memoria.usados.delete(k)
  if (memoria.usados.has(state) || memoria.usados.size > 10_000) return false
  memoria.usados.set(state, ahora + vigenciaSegundos * 1000)
  return true
}

export type Identidad = { email: string; hd: string | null; sub: string }

/** Comprueba el id_token: firma, emisor, destinatario, vigencia, nonce y correo verificado. */
export async function verificarIdToken(google: ConfigGoogle, idToken: string, nonce: string): Promise<Identidad> {
  let jwks = memoria.jwks.get(google.jwksURL)
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(google.jwksURL), { timeoutDuration: 10_000 })
    memoria.jwks.set(google.jwksURL, jwks)
  }
  const { payload } = await jwtVerify<JWTPayload & Record<string, unknown>>(idToken, jwks, {
    algorithms: ['RS256'],
    audience: google.clientId,
    clockTolerance: 30,
    issuer: google.emisores,
    maxTokenAge: '10m',
    requiredClaims: ['aud', 'exp', 'iat', 'iss', 'sub'],
  })
  if (Array.isArray(payload.aud) && payload.aud.length > 1) throw new Error('aud con varios destinatarios')
  if (payload.azp !== undefined && payload.azp !== google.clientId) throw new Error('azp incorrecto')
  if (typeof payload.nonce !== 'string' || !iguales(payload.nonce, nonce)) throw new Error('nonce incorrecto')
  if (payload.email_verified !== true) throw new Error('correo sin verificar')
  if (typeof payload.email !== 'string' || typeof payload.sub !== 'string' || !payload.sub) {
    throw new Error('faltan datos de la identidad')
  }
  return {
    email: payload.email.toLowerCase().trim(),
    hd: typeof payload.hd === 'string' ? payload.hd.toLowerCase() : null,
    sub: payload.sub,
  }
}

async function canjear(google: ConfigGoogle, code: string, verificador: string): Promise<string> {
  const r = await fetch(google.tokenURL, {
    body: new URLSearchParams({
      client_id: google.clientId,
      client_secret: google.clientSecret,
      code,
      code_verifier: verificador,
      grant_type: 'authorization_code',
      redirect_uri: uriRetorno(),
    }),
    headers: { Accept: 'application/json' },
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  })
  if (!r.ok) throw new Error(`el proveedor respondió ${r.status} al canjear el código`)
  const { id_token } = (await r.json()) as { id_token?: unknown }
  if (typeof id_token !== 'string') throw new Error('el proveedor no devolvió id_token')
  return id_token
}

type Cuenta = {
  activo?: boolean | null
  email: string
  googleSub?: null | string
  googleVinculadoEl?: null | string
  id: number
  lockUntil?: null | string
  nombre?: string
}

type Rechazo = { motivo: string; usuario?: Cuenta }

async function buscarCuenta(payload: Payload, google: ConfigGoogle, identidad: Identidad): Promise<Cuenta | Rechazo> {
  const dominio = identidad.email.split('@').at(-1) ?? ''
  const usuario = (await payload.db.findOne({
    collection: 'users',
    where: { email: { equals: identidad.email } },
  })) as Cuenta | null
  if (google.dominios.length && (identidad.hd !== dominio || !google.dominios.includes(dominio))) {
    return { motivo: 'Dominio no permitido', usuario: usuario ?? undefined }
  }
  if (!usuario) return { motivo: 'Correo no registrado' }
  if (usuario.activo === false) return { motivo: 'Cuenta desactivada', usuario }
  if (usuario.lockUntil && new Date(usuario.lockUntil).getTime() > Date.now()) return { motivo: 'Cuenta bloqueada', usuario }
  if (usuario.googleSub && usuario.googleSub !== identidad.sub) {
    return { motivo: 'El correo pertenece ahora a otra cuenta de Google', usuario }
  }
  if (!usuario.googleSub) {
    const otra = await payload.db.findOne({ collection: 'users', where: { googleSub: { equals: identidad.sub } } })
    if (otra) return { motivo: 'Esa cuenta de Google ya está vinculada a otro usuario', usuario }
  }
  return usuario
}

const anotarDenegado = (payload: Payload, origen: Origen, rechazo: Rechazo, email?: string) => {
  if (!permitirAnotarFallo(origen)) return
  const u = rechazo.usuario
  trasConfirmar(payload, undefined, () =>
    guardarActividad(payload, {
      ...origen,
      detalle: rechazo.motivo,
      evento: 'google-denegado',
      metodo: 'google',
      // De un correo sin registrar solo se guarda el dominio.
      persona: u ? nombrePersona(u) : email ? `Cuenta no registrada (@${email.split('@').at(-1)})` : 'Desconocido',
      usuario: u?.id ?? null,
    }),
  )
}

/**
 * Abre la sesión igual que el inicio con contraseña de Payload (operación "login"): lista de
 * sesiones, ganchos, JWT y cookie con el mismo nombre, atributos y caducidad.
 */
async function abrirSesion(payload: Payload, headers: Headers, id: number, identidad: Identidad): Promise<string[]> {
  const coleccion = payload.collections.users.config
  const req = await createLocalReq({ context: { metodoAcceso: 'google' }, req: { headers } }, payload)
  await initTransaction(req)
  try {
    let user = (await payload.db.findOne({ collection: 'users', req, where: { id: { equals: id } } })) as never as Cuenta &
      Record<string, unknown>
    user.collection = 'users'
    user._strategy = 'local-jwt'
    const vinculoNuevo = !user.googleSub
    if (vinculoNuevo) {
      // Se guarda junto con la sesión.
      user.googleSub = identidad.sub
      user.googleVinculadoEl = new Date().toISOString()
    }
    const { sid } = await addSessionToUser({ collectionConfig: coleccion, payload, req, user: user as never })
    for (const gancho of coleccion.hooks.beforeLogin) {
      user = (await gancho({ collection: coleccion, context: req.context, req, user: user as never })) || user
    }
    const { token } = await jwtSign({
      fieldsToSign: getFieldsToSign({ collectionConfig: coleccion, email: user.email, sid, user: user as never }),
      secret: payload.secret,
      tokenExpiration: coleccion.auth.tokenExpiration,
    })
    req.user = user as never
    await resetLoginAttempts({ collection: coleccion, doc: user as never, payload, req })
    for (const gancho of coleccion.hooks.afterLogin) {
      user = (await gancho({ collection: coleccion, context: req.context, req, token, user: user as never })) || user
    }
    if (vinculoNuevo) {
      const entrada = { ...origenDe(headers), evento: 'google-vinculado' as const, persona: nombrePersona(user), usuario: id }
      trasConfirmar(payload, await req.transactionID, () => guardarActividad(payload, entrada))
    }
    await commitTransaction(req)
    const sesion = generatePayloadCookie({
      collectionAuthConfig: coleccion.auth,
      cookiePrefix: payload.config.cookiePrefix,
      returnCookieAsObject: false,
      token,
    })
    return [sesion as string, ...(req.responseHeaders?.getSetCookie() ?? [])]
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

export async function retornoAcceso(request: Request, obtenerPayload: () => Promise<Payload>): Promise<Response> {
  const google = env.google
  if (!google) return apagado()
  // La cookie temporal se borra pase lo que pase.
  const borrar = [ponerCookieEstado('', 0)]
  if (!permitido('retorno', request.headers)) return aLogin('limite', borrar)

  const payload = await obtenerPayload()
  const origen = origenDe(request.headers)
  const parametros = new URL(request.url).searchParams
  const estado = await leerEstado(request.headers)
  const state = parametros.get('state')
  if (!estado || !state || !iguales(state, estado.state) || !gastar(estado.state)) {
    anotarDenegado(payload, origen, { motivo: 'Solicitud caducada, repetida o no válida' })
    return aLogin('error', borrar)
  }
  if (parametros.get('error')) return aLogin('cancelado', borrar)

  let identidad: Identidad
  try {
    const code = parametros.get('code')
    if (!code) throw new Error('falta el código')
    identidad = await verificarIdToken(google, await canjear(google, code, estado.verificador), estado.nonce)
  } catch (error) {
    // Solo el nombre y el motivo: nunca códigos ni tokens.
    payload.logger.warn(`Inicio con Google rechazado: ${(error as Error).name}: ${(error as Error).message}`)
    anotarDenegado(payload, origen, { motivo: 'La respuesta de Google no superó las comprobaciones' })
    return aLogin('error', borrar)
  }

  try {
    const cuenta = await buscarCuenta(payload, google, identidad)
    if ('motivo' in cuenta) {
      anotarDenegado(payload, origen, cuenta, identidad.email)
      return aLogin('denegado', borrar)
    }
    const cookies = await abrirSesion(payload, request.headers, cuenta.id, identidad)
    return redirigir(destinoSeguro(estado.destino), [...borrar, ...cookies])
  } catch (error) {
    payload.logger.error({ msg: 'No se pudo abrir la sesión con Google', nombreError: (error as Error)?.name ?? null })
    return aLogin('error', borrar)
  }
}
