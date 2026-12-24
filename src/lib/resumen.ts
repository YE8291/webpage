// Resumen semanal de seguridad y publicaciones para los administradores: lunes a las 8:00 de
// Torreón. Se guarda hasta qué lunes se envió; si el servidor estaba apagado, sale al arrancar.

import type { Payload } from 'payload'

import { env } from '../env'
import { nombresMetodo, type Evento, type Metodo } from './actividad'
import { enUnaLinea, enviar, escaparHTML, hayCorreo } from './correo'
import { fechaCorta, fechaLarga, inicioDelDia, ZONA } from './fecha'

const DIA = 24 * 60 * 60 * 1000
const HORA_ENVIO = 8 * 60 * 60 * 1000
const maximoPorSeccion = 100

/** El lunes a las 8:00 de Torreón más reciente que no sea posterior a `ahora`. */
export function ultimoCorte(ahora: Date): Date {
  const diaSemana = new Intl.DateTimeFormat('en-US', { timeZone: ZONA, weekday: 'short' })
  for (let atras = 0; atras <= 14; atras += 1) {
    const inicio = inicioDelDia(new Date(ahora.getTime() - atras * DIA))
    const corte = new Date(inicio.getTime() + HORA_ENVIO)
    if (diaSemana.format(inicio) === 'Mon' && corte <= ahora) return corte
  }
  throw new Error('No se encontró el lunes anterior')
}

type Registro = {
  createdAt: string
  detalle?: null | string
  evento: Evento
  metodo?: Metodo | null
  navegador?: null | string
  persona?: null | string
  sistema?: null | string
}

export type Seccion = { lineas: string[]; titulo: string }

const contar = (valores: string[]): [string, number][] => {
  const m = new Map<string, number>()
  for (const v of valores) m.set(v, (m.get(v) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

const veces = (n: number) => `${n} ${n === 1 ? 'vez' : 'veces'}`

export function armarSecciones(registros: Registro[]): Seccion[] {
  const de = (...ev: Evento[]) => registros.filter((r) => ev.includes(r.evento))
  const quien = (r: Registro) => r.persona || 'Desconocido'
  const porPersona = (lista: Registro[]) => contar(lista.map(quien)).map(([p, n]) => `${p}: ${veces(n)}`)
  const seccion = (titulo: string, lineas: string[]): Seccion => ({
    lineas:
      lineas.length > maximoPorSeccion
        ? [...lineas.slice(0, maximoPorSeccion), `… y ${lineas.length - maximoPorSeccion} más (ver el registro).`]
        : lineas,
    titulo,
  })

  const accesos = de('acceso')
  return [
    seccion(
      'Inicios de sesión por persona',
      contar(accesos.map(quien)).map(([p, n]) => {
        const metodos = contar(accesos.filter((r) => quien(r) === p && r.metodo).map((r) => nombresMetodo[r.metodo!]))
        return `${p}: ${veces(n)} (${metodos.map(([m, k]) => `${m} ${k}`).join(', ')})`
      }),
    ),
    seccion('Intentos fallidos con contraseña', porPersona(de('acceso-fallido'))),
    seccion('Cuentas bloqueadas por intentos', porPersona(de('bloqueo'))),
    seccion(
      'Accesos con Google denegados',
      contar(de('google-denegado').map((r) => `${quien(r)}. ${r.detalle ?? ''}`.trim())).map(([p, n]) => `${p} (${veces(n)})`),
    ),
    seccion(
      'Dispositivos nuevos',
      de('dispositivo-nuevo').map(
        (r) => `${quien(r)}: ${r.navegador ?? 'Desconocido'} en ${r.sistema ?? 'Desconocido'}, ${fechaLarga(r.createdAt, null, 'es')}`,
      ),
    ),
    seccion(
      'Publicaciones de la semana',
      contar(de('publicar').map((r) => `${r.detalle ?? 'Contenido'}, por ${quien(r)}`)).map(([p]) => p),
    ),
  ]
}

export function componerResumen(secciones: Seccion[], desde: Date, hasta: Date): { html: string; subject: string; text: string } {
  const periodo = `${fechaCorta(desde.toISOString(), 'es')} al ${fechaCorta(hasta.toISOString(), 'es')}`
  const subject = enUnaLinea(`Resumen semanal del panel: ${periodo}`, 180)
  const enlace = `${env.serverURL}/admin/collections/registro-actividad`
  const pie =
    'Recibes este correo porque eres administrador y tienes activada la opción «Recibir notificaciones por correo».'
  const text = [
    `Actividad del panel del ${periodo}.`,
    ...secciones.flatMap((s) => ['', s.titulo.toUpperCase(), ...(s.lineas.length ? s.lineas.map((l) => `- ${l}`) : ['- Nada.'])]),
    '',
    `Registro completo: ${enlace}`,
    '',
    pie,
  ].join('\n')
  const e = escaparHTML
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#111111;background:#ffffff">
<p style="font-size:16px">Actividad del panel del ${e(periodo)}.</p>
${secciones
  .map(
    (s) =>
      `<h2 style="font-size:16px;margin:20px 0 6px">${e(s.titulo)}</h2>` +
      (s.lineas.length
        ? `<ul style="font-size:14px;line-height:1.6;margin:0;padding-left:20px">${s.lineas.map((l) => `<li>${e(l)}</li>`).join('')}</ul>`
        : '<p style="font-size:14px;margin:0;color:#666666">Nada.</p>'),
  )
  .join('\n')}
<p style="margin-top:24px"><a href="${e(enlace)}">Ver el registro completo</a></p>
<p style="font-size:12px;color:#666666">${e(pie)}</p>
</body></html>`
  return { html, subject, text }
}

export async function prepararResumen(payload: Payload, desde: Date, hasta: Date) {
  const { docs } = await payload.find({
    collection: 'registro-actividad',
    depth: 0,
    limit: 20_000,
    overrideAccess: true,
    sort: '-createdAt',
    where: {
      and: [{ createdAt: { greater_than_equal: desde.toISOString() } }, { createdAt: { less_than: hasta.toISOString() } }],
    },
  })
  return componerResumen(armarSecciones((docs as unknown as Registro[]).reverse()), desde, hasta)
}

async function destinatarios(payload: Payload): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'users',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    where: {
      and: [{ rol: { equals: 'admin' } }, { activo: { not_equals: false } }, { notificacionesCorreo: { not_equals: false } }],
    },
  })
  return docs.map((u) => u.email).filter(Boolean)
}

const global_ = globalThis as typeof globalThis & { __resumenEnCurso?: boolean }

export type ResultadoResumen = 'al-dia' | 'en-curso' | 'enviado' | 'iniciado' | 'sin-correo' | 'sin-destinatarios' | 'fallo'

/** Envía el resumen si toca. Se puede llamar tantas veces como se quiera. */
export async function revisarResumen(payload: Payload, ahora = new Date()): Promise<ResultadoResumen> {
  if (global_.__resumenEnCurso) return 'en-curso'
  global_.__resumenEnCurso = true
  try {
    const corte = ultimoCorte(ahora)
    const marcar = (hasta: Date | null) =>
      payload.updateGlobal({ data: { resumenHasta: hasta?.toISOString() ?? null }, overrideAccess: true, slug: 'estado-tareas' })
    const estado = await payload.findGlobal({ overrideAccess: true, slug: 'estado-tareas' })
    // Primer arranque: se empieza a contar desde aquí, sin mandar un resumen vacío.
    if (!estado.resumenHasta) {
      await marcar(corte)
      return 'iniciado'
    }
    const anterior = new Date(estado.resumenHasta)
    if (anterior >= corte) return 'al-dia'
    if (!hayCorreo()) return 'sin-correo'

    // Cubre la semana que termina en el último corte.
    const mensaje = await prepararResumen(payload, new Date(corte.getTime() - 7 * DIA), corte)
    const para = await destinatarios(payload)
    // Se marca antes de enviar: ante un reinicio a media tanda es preferible no duplicar.
    await marcar(corte)
    if (para.length === 0) return 'sin-destinatarios'
    let enviados = 0
    for (const to of para) if (await enviar(payload, { ...mensaje, to })) enviados += 1
    if (enviados > 0) return 'enviado'
    // No salió ninguno: se vuelve a intentar en la siguiente revisión.
    await marcar(anterior)
    return 'fallo'
  } finally {
    global_.__resumenEnCurso = false
  }
}

/** Los últimos 7 días, solo para quien lo pide. No cambia la programación. */
export async function enviarResumenDePrueba(payload: Payload, para: string): Promise<'enviado' | 'fallo' | 'sin-correo'> {
  if (!hayCorreo()) return 'sin-correo'
  const hasta = new Date()
  const mensaje = await prepararResumen(payload, new Date(hasta.getTime() - 7 * DIA), hasta)
  const salio = await enviar(payload, { ...mensaje, subject: `[Prueba] ${mensaje.subject}`, to: para })
  return salio ? 'enviado' : 'fallo'
}
