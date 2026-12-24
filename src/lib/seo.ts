// Mapa del sitio y reglas para buscadores. Solo lo publicado: se consulta con control de acceso y
// sin usuario, así que los borradores y la papelera nunca llegan aquí.

import type { MetadataRoute } from 'next'
import type { Payload } from 'payload'

import { idiomas } from '../i18n/diccionario'

type Entrada = { actualizado?: string | null; ruta: string }

/** Rutas (sin idioma) que forman el mapa del sitio. */
export async function rutasPublicas(payload: Payload): Promise<Entrada[]> {
  const publicados = async (coleccion: 'areas' | 'actividades' | 'robots', prefijo: string) => {
    const r = await payload.find({
      collection: coleccion,
      depth: 0,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: { slug: true, updatedAt: true },
    })
    return (r.docs as { slug?: string | null; updatedAt?: string }[])
      .filter((d) => d.slug)
      .map((d) => ({ actualizado: d.updatedAt, ruta: `/${prefijo}/${d.slug}` }))
  }

  const configuracion = await payload.findGlobal({ depth: 0, overrideAccess: false, slug: 'configuracion' })
  const fijas: Entrada[] = [
    { ruta: '' },
    { ruta: '/areas' },
    { ruta: '/actividades' },
    { ruta: '/patrocinadores' },
    { ruta: '/robots' },
    { ruta: '/unete' },
    { ruta: '/patrocinanos' },
    { ruta: '/privacidad' },
    { ruta: '/terminos' },
    { ruta: '/terceros' },
    { ruta: '/cookies' },
    // La sección de herramientas existe solo con el interruptor encendido.
    ...(configuracion?.mostrarHerramientas ? [{ ruta: '/herramientas' }] : []),
  ]
  const [areas, actividades, robots] = await Promise.all([
    publicados('areas', 'areas'),
    publicados('actividades', 'actividades'),
    publicados('robots', 'robots'),
  ])
  return [...fijas, ...areas, ...actividades, ...robots]
}

/** Mapa del sitio: una entrada por idioma y página, cada una con sus alternativas (hreflang). */
export function construirSitemap(entradas: Entrada[], base: string): MetadataRoute.Sitemap {
  const url = (idioma: string, ruta: string) => new URL(`/${idioma}${ruta}`, base).toString()
  return entradas.flatMap((e) =>
    idiomas.map((idioma) => ({
      alternates: {
        languages: {
          ...Object.fromEntries(idiomas.map((i) => [i, url(i, e.ruta)])),
          'x-default': url('es', e.ruta),
        },
      },
      lastModified: e.actualizado ? new Date(e.actualizado) : undefined,
      url: url(idioma, e.ruta),
    })),
  )
}

/** Reglas de robots.txt. Bloqueadas por completo mientras el sitio sea de prueba. */
export function construirRobots(indexacionPermitida: boolean, base: string): MetadataRoute.Robots {
  if (!indexacionPermitida) return { rules: { disallow: '/', userAgent: '*' } }
  return {
    rules: { allow: '/', disallow: ['/admin', '/api/', '/vista-previa'], userAgent: '*' },
    sitemap: new URL('/sitemap.xml', base).toString(),
  }
}
