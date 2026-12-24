import { NextResponse, type NextRequest } from 'next/server'

// Idioma de la visita:
//  - "/" redirige a /es o /en según la cookie "idioma" (elección guardada), luego Accept-Language
//    y, si nada coincide, español.
//  - Cualquier otra ruta sin idioma (por ejemplo /foo o /robots) se reescribe a una ruta que no
//    existe en el idioma detectado: así se muestra el 404 localizado con estado 404.
// También pasa el idioma y la ruta original a las páginas mediante cabeceras de la petición.

const idiomas = ['es', 'en'] as const
type Idioma = (typeof idiomas)[number]

const esIdioma = (v: unknown): v is Idioma => typeof v === 'string' && (idiomas as readonly string[]).includes(v)

function detectar(request: NextRequest): Idioma {
  const guardado = request.cookies.get('idioma')?.value
  if (esIdioma(guardado)) return guardado
  const cabecera = request.headers.get('accept-language') ?? ''
  const preferidos = cabecera
    .split(',')
    .map((parte, orden) => {
      const [etiqueta = '', ...params] = parte.trim().split(';')
      const q = Number(params.find((p) => p.trim().startsWith('q='))?.split('=')[1] ?? 1)
      return { etiqueta: etiqueta.trim().toLowerCase(), orden, q: Number.isFinite(q) ? q : 0 }
    })
    .filter((p) => p.etiqueta && p.q > 0)
    .sort((a, b) => b.q - a.q || a.orden - b.orden)
  for (const p of preferidos) {
    const base = p.etiqueta.split('-')[0]
    if (esIdioma(base)) return base
  }
  return 'es'
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const primero = pathname.split('/')[1]
  const cabeceras = new Headers(request.headers)
  cabeceras.set('x-ruta', pathname)

  if (esIdioma(primero)) {
    cabeceras.set('x-lang', primero)
    return NextResponse.next({ request: { headers: cabeceras } })
  }

  const idioma = detectar(request)
  cabeceras.set('x-lang', idioma)

  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/${idioma}`
    url.search = ''
    const respuesta = NextResponse.redirect(url, 307)
    respuesta.headers.set('Cache-Control', 'no-store')
    respuesta.headers.set('Vary', 'Accept-Language, Cookie')
    return respuesta
  }

  const destino = request.nextUrl.clone()
  destino.pathname = `/${idioma}/_no-encontrada`
  return NextResponse.rewrite(destino, { request: { headers: cabeceras } })
}

export const config = {
  // Se excluyen el panel, el inicio de sesión con Google (/auth), la API de Payload, los archivos internos de Next, la vista previa y
  // cualquier archivo con extensión (imágenes, fuentes, favicon...).
  matcher: ['/((?!api(?:/|$)|admin(?:/|$)|auth(?:/|$)|_next/|vista-previa(?:/|$)|.*\\.[a-zA-Z0-9]+$).*)'],
}
