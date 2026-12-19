import type { Media } from '../payload-types'

type Proporcion = '4x3' | '3x2' | '16x9' | 'libre'

type Props = {
  className?: string
  /** Hero: se carga de inmediato. El resto, de forma diferida. */
  prioridad?: boolean
  proporcion?: Proporcion
  media: Media
  /** Atributo sizes del navegador: ancho que ocupa la imagen según la pantalla. */
  sizes: string
}

type Tamano = { ancho: number; url: string; alto: number }

function tamanos(media: Media): Tamano[] {
  const lista: Tamano[] = []
  for (const t of [media.sizes?.thumbnail, media.sizes?.card, media.sizes?.large]) {
    if (t?.url && t.width && t.height) lista.push({ alto: t.height, ancho: t.width, url: t.url })
  }
  return lista
}

/**
 * Imagen con srcset a partir de los tamaños que genera Payload (400, 800 y 1600 px de ancho).
 * Con width y height para reservar el espacio, y alt tomado de la imagen.
 */
export function Imagen({ className, media, prioridad = false, proporcion = '4x3', sizes }: Props) {
  if (!media.url) return null
  const lista = tamanos(media)
  const srcSet = lista.length > 1 ? lista.map((t) => `${t.url} ${t.ancho}w`).join(', ') : undefined
  const mayor = lista[lista.length - 1]
  const src = mayor?.url ?? media.url
  const ancho = mayor?.ancho ?? media.width ?? 1600
  const alto = mayor?.alto ?? media.height ?? 1200
  const foco =
    media.focalX != null && media.focalY != null ? `${media.focalX}% ${media.focalY}%` : undefined
  return (
    <span className={`foto foto--${proporcion}${className ? ` ${className}` : ''}`}>
      <img
        alt={media.alt ?? ''}
        decoding="async"
        fetchPriority={prioridad ? 'high' : undefined}
        height={alto}
        loading={prioridad ? 'eager' : 'lazy'}
        sizes={srcSet ? sizes : undefined}
        src={src}
        srcSet={srcSet}
        style={foco ? { objectPosition: foco } : undefined}
        width={ancho}
      />
    </span>
  )
}

/** Logotipo: sin recortes. Prefiere el tamaño grande (conserva la proporción) o el original. */
export function Logotipo({ media, sizes, className }: { className?: string; media: Media; sizes: string }) {
  const grande = media.sizes?.large
  const src = grande?.url ?? media.url
  if (!src) return null
  const ancho = grande?.width ?? media.width ?? 400
  const alto = grande?.height ?? media.height ?? 300
  return (
    <img
      alt={media.alt ?? ''}
      className={className}
      decoding="async"
      height={alto}
      loading="lazy"
      sizes={sizes}
      src={src}
      width={ancho}
    />
  )
}

export const esImagenUtil = (m: unknown): m is Media =>
  typeof m === 'object' && m !== null && 'url' in m && typeof (m as Media).url === 'string'

/** Fuente de un logotipo del equipo sin recortes (los tamaños pequeños de Payload recortan a 4:3). */
export function fuenteLogo(media: Media): { alto: number; ancho: number; src: string } | null {
  const grande = media.sizes?.large
  const src = grande?.url ?? media.url
  if (!src) return null
  return { alto: grande?.height ?? media.height ?? 64, ancho: grande?.width ?? media.width ?? 64, src }
}
