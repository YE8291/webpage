// Vista previa para el personal: rutas permitidas y construcción de direcciones internas.
// Las direcciones SIEMPRE se arman a partir de colección + slug validados; nunca se reenvía
// una dirección recibida (así no hay redirecciones abiertas).

import { esIdioma, rutas, type Idioma } from '../i18n/diccionario'

export const coleccionesVistaPrevia = ['areas', 'actividades', 'robots', 'inicio'] as const
export type ColeccionVistaPrevia = (typeof coleccionesVistaPrevia)[number]

export const formatoSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function esColeccionVistaPrevia(valor: unknown): valor is ColeccionVistaPrevia {
  return typeof valor === 'string' && (coleccionesVistaPrevia as readonly string[]).includes(valor)
}

export type DestinoVistaPrevia = { coleccion: ColeccionVistaPrevia; idioma: Idioma; slug: string | null }

/** Valida los parámetros. Devuelve null si algo no es válido. */
export function leerDestino(params: {
  coleccion: string | null
  idioma: string | null
  slug: string | null
}): DestinoVistaPrevia | null {
  const { coleccion, idioma, slug } = params
  if (!esColeccionVistaPrevia(coleccion)) return null
  const lang: Idioma = esIdioma(idioma) ? idioma : 'es'
  if (coleccion === 'inicio') return { coleccion, idioma: lang, slug: null }
  if (!slug || slug.length > 120 || !formatoSlug.test(slug)) return null
  return { coleccion, idioma: lang, slug }
}

export function rutaDeDestino(destino: DestinoVistaPrevia): string {
  if (destino.coleccion === 'inicio' || !destino.slug) return `/${destino.idioma}`
  return `/${destino.idioma}/${rutas[destino.coleccion]}/${destino.slug}`
}

/** Convierte una ruta pública (/es/areas/diseno) en destino. Solo acepta las rutas de la lista. */
export function destinoDeRuta(rutaPublica: string | null): DestinoVistaPrevia | null {
  if (!rutaPublica) return null
  const m = rutaPublica.match(/^\/(es|en)(?:\/(areas|actividades|robots)\/([a-z0-9-]+))?\/?$/)
  if (!m) return null
  if (!m[2]) return leerDestino({ coleccion: 'inicio', idioma: m[1]!, slug: null })
  return leerDestino({ coleccion: m[2], idioma: m[1]!, slug: m[3]! })
}

/** Dirección del botón "Vista previa" del panel (relativa: funciona con cualquier host). */
export function urlVistaPrevia(coleccion: ColeccionVistaPrevia, slug: string | null | undefined, idioma: string): string | null {
  if (coleccion !== 'inicio' && (!slug || !formatoSlug.test(slug))) return null
  const q = new URLSearchParams({ coleccion, idioma: esIdioma(idioma) ? idioma : 'es' })
  if (coleccion !== 'inicio' && slug) q.set('slug', slug)
  return `/vista-previa?${q.toString()}`
}
