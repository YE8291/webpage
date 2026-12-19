// Fechas: se muestran siempre en la hora de Torreón (America/Monterrey), con el formato del idioma.

import type { Idioma } from '../i18n/diccionario'

export const ZONA = 'America/Monterrey'
const LOCALE: Record<Idioma, string> = { en: 'en-US', es: 'es-MX' }

type Partes = { dia: number; mes: number; anio: number }

function partesEnZona(fecha: Date): Partes {
  const f = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'numeric',
    timeZone: ZONA,
    year: 'numeric',
  })
  const partes = Object.fromEntries(f.formatToParts(fecha).map((p) => [p.type, Number(p.value)]))
  return { anio: partes.year as number, dia: partes.day as number, mes: partes.month as number }
}

function desfaseMs(instante: number): number {
  const f = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    month: 'numeric',
    second: 'numeric',
    timeZone: ZONA,
    year: 'numeric',
  })
  const p = Object.fromEntries(f.formatToParts(new Date(instante)).map((x) => [x.type, Number(x.value)]))
  const comoUTC = Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!)
  return comoUTC - Math.floor(instante / 1000) * 1000
}

/** Instante (UTC) en que empieza el día de Torreón que contiene a `fecha`. */
export function inicioDelDia(fecha: Date): Date {
  const { anio, dia, mes } = partesEnZona(fecha)
  const aprox = Date.UTC(anio, mes - 1, dia, 0, 0, 0)
  let instante = aprox - desfaseMs(aprox)
  instante = aprox - desfaseMs(instante)
  return new Date(instante)
}

/**
 * Una actividad es "pasada" solo después de su fin; si no tiene fecha de fin, después de que
 * termine el día en que empieza (hora de Torreón).
 */
export function esPasada(inicio: string, fin: string | null | undefined, ahora = new Date()): boolean {
  if (fin) return new Date(fin).getTime() < ahora.getTime()
  return new Date(inicio).getTime() < inicioDelDia(ahora).getTime()
}

export function diaMes(fecha: string, idioma: Idioma) {
  const d = new Date(fecha)
  const dia = new Intl.DateTimeFormat(LOCALE[idioma], { day: 'numeric', timeZone: ZONA }).format(d)
  const mes = new Intl.DateTimeFormat(LOCALE[idioma], { month: 'short', timeZone: ZONA })
    .format(d)
    .replace('.', '')
  const anio = new Intl.DateTimeFormat(LOCALE[idioma], { timeZone: ZONA, year: 'numeric' }).format(d)
  const diaSemana = new Intl.DateTimeFormat(LOCALE[idioma], { timeZone: ZONA, weekday: 'long' }).format(d)
  return { anio, dia, diaSemana, mes }
}

/** "sábado, 14 de marzo de 2026, 10:00 a.m." o un rango si hay fecha de fin. */
export function fechaLarga(inicio: string, fin: string | null | undefined, idioma: Idioma): string {
  const opciones: Intl.DateTimeFormatOptions = { dateStyle: 'full', timeStyle: 'short', timeZone: ZONA }
  const f = new Intl.DateTimeFormat(LOCALE[idioma], opciones)
  const a = new Date(inicio)
  if (!fin || new Date(fin).getTime() === a.getTime()) return f.format(a)
  return f.formatRange(a, new Date(fin))
}

/** Fecha corta para listados: "14 mar 2026". */
export function fechaCorta(fecha: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(LOCALE[idioma], {
    day: 'numeric',
    month: 'short',
    timeZone: ZONA,
    year: 'numeric',
  }).format(new Date(fecha))
}

/** Atributo datetime para <time>: fecha y hora con la zona. */
export const isoParaTime = (fecha: string): string => new Date(fecha).toISOString()

/** Hora de inicio ("10:00 a.m.") para mostrar bajo la fecha. */
export function horaCorta(fecha: string, idioma: Idioma): string {
  return new Intl.DateTimeFormat(LOCALE[idioma], { timeStyle: 'short', timeZone: ZONA }).format(new Date(fecha))
}
