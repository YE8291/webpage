// Datos estructurados (JSON-LD). Se serializan escapando "<" (y los separadores de línea de
// Unicode) para que ningún texto del panel pueda cerrar la etiqueta <script> ni inyectar HTML.

export function serializarJsonLd(datos: unknown): string {
  return JSON.stringify(datos)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

type RedesEntrada = Record<string, string | null | undefined> | null | undefined

/** Organización del equipo, para la página de inicio. */
export function organizacionJsonLd(entrada: {
  descripcion?: string | null
  direccion?: string | null
  email?: string | null
  logo?: string | null
  nombre: string
  redes?: RedesEntrada
  url: string
}) {
  const sameAs = Object.values(entrada.redes ?? {}).filter(
    (v): v is string => typeof v === 'string' && /^https?:\/\//i.test(v),
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: entrada.nombre,
    url: entrada.url,
    ...(entrada.descripcion ? { description: entrada.descripcion } : {}),
    ...(entrada.logo ? { logo: entrada.logo } : {}),
    ...(entrada.email ? { email: entrada.email } : {}),
    ...(entrada.direccion ? { address: entrada.direccion } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

/**
 * Evento de una actividad. Devuelve null si los datos no alcanzan (Google exige nombre, fecha
 * de inicio y lugar); entonces la página no publica datos estructurados.
 */
export function eventoJsonLd(entrada: {
  descripcion?: string | null
  fechaFin?: string | null
  fechaInicio?: string | null
  imagen?: string | null
  lugar?: string | null
  organizador: string
  titulo?: string | null
  url: string
}) {
  const inicio = entrada.fechaInicio ? new Date(entrada.fechaInicio) : null
  if (!entrada.titulo?.trim() || !inicio || Number.isNaN(inicio.getTime()) || !entrada.lugar?.trim()) {
    return null
  }
  const fin = entrada.fechaFin ? new Date(entrada.fechaFin) : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: entrada.titulo.trim(),
    startDate: inicio.toISOString(),
    ...(fin && !Number.isNaN(fin.getTime()) && fin >= inicio ? { endDate: fin.toISOString() } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: entrada.lugar.trim(), address: entrada.lugar.trim() },
    organizer: { '@type': 'Organization', name: entrada.organizador },
    url: entrada.url,
    ...(entrada.descripcion ? { description: entrada.descripcion } : {}),
    ...(entrada.imagen ? { image: [entrada.imagen] } : {}),
  }
}
