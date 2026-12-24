// Dispositivos conocidos de cada cuenta. El navegador guarda un valor aleatorio en una cookie
// httpOnly; la base solo guarda su huella (HMAC ligada al usuario), así que ni la base sirve para
// suplantar la cookie ni se puede relacionar a dos cuentas del mismo equipo.

import { createHmac, randomBytes } from 'node:crypto'

import { generateCookie, parseCookies } from 'payload/shared'
import type { Payload } from 'payload'

import { env, useSecureCookies } from '../env'
import { guardarActividad, nombresMetodo, nombrePersona, type Metodo, type Origen } from './actividad'
import { enUnaLinea, enviar, escaparHTML, trasConfirmar } from './correo'
import { fechaLarga } from './fecha'

// Los navegadores no conservan una cookie más de 400 días.
const duracionSegundos = 400 * 24 * 60 * 60
const formato = /^[A-Za-z0-9_-]{43}$/

export const nombreCookieDispositivo = (prefijo: string) => `${prefijo}-dispositivo`

/** Reutiliza el valor del navegador o crea uno, y arma el Set-Cookie que lo renueva. */
export function cookieDispositivo(headers: Headers, prefijo: string): { cookie: string; valor: string } {
  const nombre = nombreCookieDispositivo(prefijo)
  const actual = parseCookies(headers).get(nombre)
  const valor = actual && formato.test(actual) ? actual : randomBytes(32).toString('base64url')
  const cookie = generateCookie<false>({
    name: nombre,
    httpOnly: true,
    maxAge: duracionSegundos,
    path: '/',
    returnCookieAsObject: false,
    sameSite: 'Lax',
    secure: useSecureCookies,
    value: valor,
  })
  return { cookie, valor }
}

export const huellaDispositivo = (usuario: number | string, valor: string): string =>
  createHmac('sha256', env.payloadSecret).update(`dispositivo:${usuario}:${valor}`).digest('base64url')

type Acceso = Origen & {
  email: string
  fecha: Date
  metodo: Metodo
  nombre: string
  usuario: number
  valor: string
}

export function componerAvisoDispositivo(a: Omit<Acceso, 'usuario' | 'valor'>): { html: string; subject: string; text: string } {
  const nombre = enUnaLinea(a.nombre, 100) || 'Hola'
  const subject = 'Nuevo inicio de sesión en tu cuenta del panel'
  const datos: [string, string][] = [
    ['Fecha y hora (Torreón)', fechaLarga(a.fecha.toISOString(), null, 'es')],
    ['Método', nombresMetodo[a.metodo]],
    ['Navegador y sistema', `${a.navegador ?? 'Desconocido'} en ${a.sistema ?? 'Desconocido'}`],
    ...(a.ip ? ([['Dirección IP', a.ip]] as [string, string][]) : []),
  ]
  const intro = `${nombre}, tu cuenta del panel se usó desde un dispositivo que no conocíamos.`
  const accion =
    'Si fuiste tú, no tienes que hacer nada. Si no fuiste tú, avisa de inmediato a un administrador y cambia tu contraseña (en /admin, «¿Olvidaste tu contraseña?», o desde tu cuenta).'
  const pie = 'Este aviso de seguridad se envía siempre, aunque tengas apagadas las notificaciones.'
  const text = [intro, '', ...datos.map(([k, v]) => `${k}: ${v}`), '', accion, '', pie].join('\n')
  const e = escaparHTML
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#111111;background:#ffffff">
<p style="font-size:16px">${e(intro)}</p>
<p style="font-size:15px;line-height:1.7">${datos.map(([k, v]) => `${e(k)}: <strong>${e(v)}</strong>`).join('<br>')}</p>
<p style="font-size:15px">${e(accion)}</p>
<p style="font-size:12px;color:#666666">${e(pie)}</p>
</body></html>`
  return { html, subject, text }
}

async function atenderAcceso(payload: Payload, a: Acceso): Promise<void> {
  const persona = nombrePersona(a)
  const comun = { ip: a.ip, metodo: a.metodo, navegador: a.navegador, persona, sistema: a.sistema, usuario: a.usuario }
  await guardarActividad(payload, { ...comun, evento: 'acceso' })

  const huella = huellaDispositivo(a.usuario, a.valor)
  const { docs } = await payload.find({
    collection: 'dispositivos',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { huella: { equals: huella } },
  })
  const datos = { navegador: a.navegador, sistema: a.sistema, ultimoAcceso: a.fecha.toISOString() }
  if (docs[0]) {
    await payload.update({ collection: 'dispositivos', data: datos, id: docs[0].id, overrideAccess: true })
    return
  }
  await payload.create({
    collection: 'dispositivos',
    data: { ...datos, huella, usuario: a.usuario },
    overrideAccess: true,
  })
  await guardarActividad(payload, { ...comun, evento: 'dispositivo-nuevo' })
  await enviar(payload, { ...componerAvisoDispositivo(a), to: a.email })
}

/** Anota un inicio de sesión correcto y avisa si el dispositivo es nuevo. En segundo plano. */
export function programarAcceso(payload: Payload, transaccion: number | string | undefined, acceso: Acceso): void {
  trasConfirmar(payload, transaccion, () => atenderAcceso(payload, acceso))
}
