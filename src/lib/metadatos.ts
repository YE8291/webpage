import type { Metadata } from 'next'

import { idiomas, type Idioma } from '../i18n/diccionario'
import type { Media } from '../payload-types'
import { esImagenUtil } from '../components/Imagen'
import { env } from '../env'
import { obtenerConfiguracion, usuarioVistaPrevia } from './datos'

type Entrada = {
  /** Ruta sin idioma: '' para el inicio, '/areas/diseno' para una página. */
  camino: string
  descripcion?: string | null
  idioma: Idioma
  imagen?: unknown
  titulo: string
  /** Si es el inicio, el título se usa tal cual (sin " | Nombre del equipo"). */
  absoluto?: boolean
}

const localeOG: Record<Idioma, string> = { en: 'en_US', es: 'es_MX' }

/** Título, descripción, canonical, hreflang y Open Graph de una página pública. */
export async function metadatosPagina({
  absoluto,
  camino,
  descripcion,
  idioma,
  imagen,
  titulo,
}: Entrada): Promise<Metadata> {
  const [configuracion, borrador] = await Promise.all([obtenerConfiguracion(idioma), usuarioVistaPrevia()])
  const nombre = configuracion?.nombreEquipo ?? 'Golden Yellow Experience 8291'
  const url = `/${idioma}${camino}`
  const languages: Record<string, string> = Object.fromEntries(
    idiomas.map((i) => [i, `/${i}${camino}`]),
  )
  languages['x-default'] = `/es${camino}`
  const texto = descripcion?.trim() || configuracion?.lema || undefined
  const foto = esImagenUtil(imagen) ? (imagen as Media) : null
  const imagenOG = foto?.sizes?.large?.url ?? foto?.url
  return {
    alternates: { canonical: url, languages },
    description: texto,
    openGraph: {
      description: texto,
      images: imagenOG
        ? [
            {
              alt: foto?.alt ?? undefined,
              height: foto?.sizes?.large?.height ?? foto?.height ?? undefined,
              url: imagenOG,
              width: foto?.sizes?.large?.width ?? foto?.width ?? undefined,
            },
          ]
        : undefined,
      locale: localeOG[idioma],
      siteName: nombre,
      title: absoluto ? titulo : `${titulo} | ${nombre}`,
      type: 'website',
      url,
    },
    // Sin ALLOW_INDEXING=true (sitio de prueba) y en la vista previa no se indexa nada.
    robots: borrador || !env.indexacionPermitida ? { follow: false, index: false } : undefined,
    title: absoluto ? { absolute: titulo } : titulo,
  }
}
