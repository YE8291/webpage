// Avisos por correo al equipo: qué se envía, a quién y con qué frecuencia.

import type { Payload } from 'payload'

import type { Rol } from '../access/roles'
import { enUnaLinea, enviar, escaparHTML, hayCorreo, trasConfirmar } from './correo'

export type TipoAviso = 'publicacion' | 'revision'

const destinatariosPorTipo: Record<TipoAviso, Rol[]> = {
  publicacion: ['admin'],
  revision: ['admin', 'editor'],
}

/** Como máximo un correo por documento y tipo de aviso en este tiempo. */
export const ventanaMs = 10 * 60 * 1000

/** Sustituible en las pruebas. */
export const reloj = { ahora: (): number => Date.now() }

// En memoria del proceso: se reinicia con el servidor.
const global_ = globalThis as typeof globalThis & { __avisos?: Map<string, number> }
const ultimos = (global_.__avisos ??= new Map<string, number>())

export const olvidarLimites = (): void => ultimos.clear()

/** Aparta el turno de un aviso. Devuelve cómo liberarlo, o null si aún no toca. */
function reservar(clave: string): (() => void) | null {
  const ahora = reloj.ahora()
  for (const [k, hora] of ultimos) if (ahora - hora >= ventanaMs) ultimos.delete(k)
  if (ultimos.has(clave)) return null
  ultimos.set(clave, ahora)
  return () => {
    if (ultimos.get(clave) === ahora) ultimos.delete(clave)
  }
}

export type DatosAviso = {
  actor: string
  enlace: string
  tipo: TipoAviso
  /** Nombre del tipo de contenido, por ejemplo "Actividad". */
  tipoContenido: string
  titulo: string
}

export function componerAviso(d: DatosAviso): { html: string; subject: string; text: string } {
  const actor = enUnaLinea(d.actor, 100) || 'Una persona del equipo'
  const titulo = enUnaLinea(d.titulo) || '(sin título)'
  const tipo = enUnaLinea(d.tipoContenido, 60)
  const revision = d.tipo === 'revision'
  const accion = revision ? 'marcó como listo para revisión' : 'publicó'
  const subject = enUnaLinea(`${revision ? 'Listo para revisión' : 'Publicado'}: ${tipo} «${titulo}»`, 180)
  const boton = revision ? 'Revisar en el panel' : 'Ver en el panel'
  const pie =
    'Recibes este correo porque tu cuenta del panel tiene activada la opción «Recibir notificaciones por correo». Puedes apagarla en tu cuenta.'
  const text = [`${actor} ${accion} un contenido.`, '', `Tipo: ${tipo}`, `Título: ${titulo}`, '', `${boton}: ${d.enlace}`, '', pie].join('\n')
  const e = escaparHTML
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#111111;background:#ffffff">
<p style="font-size:16px"><strong>${e(actor)}</strong> ${accion} un contenido.</p>
<p style="font-size:15px;line-height:1.6">Tipo: <strong>${e(tipo)}</strong><br>Título: <strong>${e(titulo)}</strong></p>
<p><a href="${e(d.enlace)}" style="display:inline-block;padding:10px 18px;background:#DCA62A;color:#111111;font-weight:bold;text-decoration:none;border-radius:4px">${boton}</a></p>
<p style="font-size:13px;word-break:break-all">${e(d.enlace)}</p>
<p style="font-size:12px;color:#666666">${e(pie)}</p>
</body></html>`
  return { html, subject, text }
}

/** Personas que deben recibir el aviso: por rol, sin quien actuó, sin bloqueadas y sin las que lo apagaron. */
async function destinatarios(payload: Payload, tipo: TipoAviso, actorId: number | string): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'users',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    showHiddenFields: true,
    where: {
      and: [
        { rol: { in: destinatariosPorTipo[tipo] } },
        { id: { not_equals: actorId } },
        { notificacionesCorreo: { not_equals: false } },
        { activo: { not_equals: false } },
      ],
    },
  })
  const ahora = Date.now()
  return docs
    .filter((u) => {
      const bloqueo = (u as { lockUntil?: null | string }).lockUntil
      return !bloqueo || new Date(bloqueo).getTime() <= ahora
    })
    .map((u) => u.email)
    .filter(Boolean)
}

/** Deja programado un aviso para cuando se confirme el guardado. */
export function programarAviso(
  payload: Payload,
  transaccion: number | string | undefined,
  aviso: DatosAviso & { actorId: number | string; documento: string },
): void {
  trasConfirmar(payload, transaccion, async () => {
    if (!hayCorreo()) return
    const liberar = reservar(`${aviso.tipo}:${aviso.documento}`)
    if (!liberar) return
    let enviados = 0
    try {
      const mensaje = componerAviso(aviso)
      // Un correo por persona, para no mostrar las direcciones de unas a otras.
      for (const to of await destinatarios(payload, aviso.tipo, aviso.actorId)) {
        if (await enviar(payload, { ...mensaje, to })) enviados += 1
      }
    } finally {
      // Si no salió ninguno, el siguiente guardado puede volver a intentarlo.
      if (enviados === 0) liberar()
    }
  })
}
