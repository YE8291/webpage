// Envío de correo. Reglas:
// - Nunca bloquea ni hace fallar un guardado: se envía fuera de la petición.
// - Solo sale si la transacción de la base de datos se confirmó.
// - Los errores se registran sin destinatarios, asuntos ni textos (pueden tener datos personales).

import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { EmailAdapter, Payload, SendEmailOptions } from 'payload'

import { nombreRemitente, type ConfigSMTP } from './smtp'

export type Transporte = (mensaje: SendEmailOptions) => Promise<unknown>
type Tarea = () => Promise<unknown>
type IDTransaccion = number | string

type Estado = {
  /** null = correo sin configurar. */
  transporte: Transporte | null
  pendientes: Set<Promise<void>>
  porTransaccion: Map<IDTransaccion, Tarea[]>
  /** Cuerpo HTML de un correo de Payload (contraseña) -> su transacción y su texto plano. */
  porMensaje: Map<string, { id?: IDTransaccion; texto: string }>
}

// En globalThis: Next puede cargar este módulo más de una vez (por ejemplo al recargar en
// desarrollo) mientras la instancia de Payload se conserva, y todos deben ver el mismo estado.
const global_ = globalThis as typeof globalThis & { __correo?: Estado }
const estado: Estado = (global_.__correo ??= {
  transporte: null,
  pendientes: new Set(),
  porTransaccion: new Map(),
  porMensaje: new Map(),
})

/** Una sola línea sin caracteres de control: sirve para el asunto y para el texto. */
export const enUnaLinea = (texto: string, maximo = 150): string => {
  // eslint-disable-next-line no-control-regex
  const limpio = texto.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\s]+/g, ' ').trim()
  return limpio.length > maximo ? `${limpio.slice(0, maximo - 1)}…` : limpio
}

export const escaparHTML = (texto: string): string =>
  texto.replace(
    /[&<>"']/g,
    (c) => ({ '"': '&quot;', '&': '&amp;', "'": '&#39;', '<': '&lt;', '>': '&gt;' })[c] as string,
  )

export const hayCorreo = (): boolean => estado.transporte !== null

/** Para las pruebas: sustituye (o quita, con null) el transporte. */
export const usarTransporte = (transporte: Transporte | null): void => {
  estado.transporte = transporte
}

/** Para las pruebas: espera a que terminen los envíos en curso. */
export async function esperarEnvios(): Promise<void> {
  while (estado.pendientes.size > 0) await Promise.all(estado.pendientes)
}

const registrarFallo = (payload: Payload, error: unknown, msg: string): void => {
  const e = error as { code?: string; command?: string; name?: string; responseCode?: number }
  payload.logger.error({
    codigo: e?.code ?? null,
    msg,
    nombreError: e?.name ?? null,
    ordenSMTP: e?.command ?? null,
    respuestaSMTP: e?.responseCode ?? null,
  })
}

/** Envía ahora. Devuelve si salió; nunca lanza. */
export async function enviar(payload: Payload, mensaje: SendEmailOptions): Promise<boolean> {
  const { transporte } = estado
  if (!transporte) return false
  try {
    await transporte(mensaje)
    return true
  } catch (error) {
    registrarFallo(payload, error, 'No se pudo enviar un correo')
    return false
  }
}

const programar = (payload: Payload, tarea: Tarea): void => {
  const promesa: Promise<void> = new Promise((resolver) => {
    setImmediate(() => {
      tarea()
        .catch((error) => registrarFallo(payload, error, 'No se pudo preparar un correo'))
        .finally(() => {
          estado.pendientes.delete(promesa)
          resolver()
        })
    })
  })
  estado.pendientes.add(promesa)
}

const vigilado = Symbol.for('correo.transacciones')

// Payload no avisa cuando confirma una transacción, así que se envuelven las dos funciones del
// adaptador de base de datos que la terminan.
function vigilarTransacciones(payload: Payload): void {
  const db = payload.db as Payload['db'] & { [vigilado]?: boolean }
  if (db[vigilado]) return
  db[vigilado] = true
  const confirmar = db.commitTransaction
  const deshacer = db.rollbackTransaction

  db.commitTransaction = async function (this: unknown, id) {
    const clave = await id
    const tareas = estado.porTransaccion.get(clave) ?? []
    estado.porTransaccion.delete(clave)
    // Si la confirmación falla, lanza y las tareas se descartan.
    await confirmar.call(this, id)
    for (const tarea of tareas) programar(payload, tarea)
  }
  db.rollbackTransaction = async function (this: unknown, id) {
    estado.porTransaccion.delete(await id)
    await deshacer.call(this, id)
  }
}

/** Ejecuta la tarea en segundo plano cuando la transacción se confirme (o ya, si no hay ninguna). */
export function trasConfirmar(payload: Payload, id: IDTransaccion | undefined, tarea: Tarea): void {
  if (id === undefined || id === null) return programar(payload, tarea)
  vigilarTransacciones(payload)
  const tareas = estado.porTransaccion.get(id) ?? []
  tareas.push(tarea)
  estado.porTransaccion.set(id, tareas)
}

/**
 * Para los correos que arma Payload, que solo admiten HTML: recuerda en qué transacción se generó
 * el cuerpo y qué texto plano lo acompaña.
 */
export function prepararCorreoPayload(html: string, texto: string, id: IDTransaccion | undefined): void {
  estado.porMensaje.set(html, { id, texto })
}

/**
 * Adaptador de correo de Payload. Con SMTP usa el oficial de nodemailer; sin SMTP no envía nada y
 * avisa una vez al arrancar. En ambos casos "sendEmail" devuelve enseguida y envía después.
 */
export async function adaptadorCorreo(smtp: {
  config: ConfigSMTP | null
  problema: string | null
}): Promise<EmailAdapter> {
  const c = smtp.config
  const nodemailer = c
    ? await nodemailerAdapter({
        defaultFromAddress: c.correo,
        defaultFromName: c.nombre,
        // Sin comprobar al arrancar: un servidor de correo caído no debe retrasar el sitio.
        skipVerify: true,
        transportOptions: {
          auth: c.usuario ? { pass: c.clave, user: c.usuario } : undefined,
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          host: c.host,
          port: c.puerto,
          // Con contraseña y sin TLS directo (587), STARTTLS es obligatorio.
          requireTLS: !c.seguro && Boolean(c.usuario),
          secure: c.seguro,
          socketTimeout: 20_000,
        },
      })
    : null

  return ({ payload }) => {
    const real = nodemailer?.({ payload })
    estado.transporte = real ? (mensaje) => real.sendEmail(mensaje) : null
    if (!real) {
      payload.logger.warn(`Correo desactivado (${smtp.problema}): el sitio no enviará ningún correo.`)
    }
    return {
      name: real?.name ?? 'sin-correo',
      defaultFromAddress: c?.correo ?? 'sin-configurar@localhost',
      defaultFromName: c?.nombre ?? nombreRemitente,
      sendEmail: async (mensaje) => {
        const html = typeof mensaje.html === 'string' ? mensaje.html : ''
        const extra = estado.porMensaje.get(html)
        estado.porMensaje.delete(html)
        const completo = extra ? { ...mensaje, text: extra.texto } : mensaje
        trasConfirmar(payload, extra?.id, () => enviar(payload, completo))
      },
    }
  }
}
