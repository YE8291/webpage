import type { Idioma } from '../i18n/diccionario'

/** ¿La dirección apunta a otro sitio (http/https)? */
export const esExterna = (url: string): boolean => /^https?:\/\//i.test(url)

/** Dirección segura para un enlace: solo http(s) o rutas del sitio; si no, null. */
export function enlaceSeguro(url: string | null | undefined): string | null {
  const v = (url ?? '').trim()
  if (/^https?:\/\//i.test(v)) {
    try {
      const u = new URL(v)
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null
    } catch {
      return null
    }
  }
  if (/^\/(?!\/)[^\s\\]*$/.test(v)) return v
  return null
}

/** Ruta del sitio con idioma: ruta('es', '/areas') -> '/es/areas'. Respeta rutas que ya traen idioma. */
export function ruta(idioma: Idioma, camino = ''): string {
  const limpio = camino.replace(/^\/+/, '')
  if (/^(es|en)(\/|$)/.test(limpio)) return `/${limpio}`
  return limpio ? `/${idioma}/${limpio}` : `/${idioma}`
}

/** Teléfono para un enlace tel: solo + y dígitos. */
export const telefonoParaEnlace = (t: string): string => t.replace(/[^\d+]/g, '')

/** Identifica un video de YouTube. Devuelve null si no lo es. */
export function idYouTube(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else {
        const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)
        id = m?.[1] ?? null
      }
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null
  } catch {
    return null
  }
}
