import config from '@payload-config'
import { cookies, draftMode, headers } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { esPersonal } from '../../../access'
import { useSecureCookies } from '../../../env'
import { leerDestino, rutaDeDestino } from '../../../lib/vistaPrevia'

// Activa la vista previa (modo borrador de Next) solo para personal con sesión en el panel.
// La dirección a la que se redirige se arma desde colección + slug validados, nunca desde una
// dirección recibida.
export async function GET(request: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || !esPersonal(user)) {
    return new NextResponse('Necesitas iniciar sesión en el panel para usar la vista previa. / You need to sign in to the admin panel to use the preview.', {
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
      status: 401,
    })
  }

  const p = request.nextUrl.searchParams
  const destino = leerDestino({ coleccion: p.get('coleccion'), idioma: p.get('idioma'), slug: p.get('slug') })
  if (!destino) {
    return new NextResponse('Solicitud no válida. / Invalid request.', {
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
      status: 400,
    })
  }

  const modo = await draftMode()
  modo.enable()

  // Next marca la cookie como Secure fuera de desarrollo; por HTTP (red local) el navegador la
  // descartaría. Se vuelve a escribir con las mismas reglas que el resto del sitio.
  const almacen = await cookies()
  const valor = almacen.get('__prerender_bypass')?.value
  if (valor) {
    almacen.set('__prerender_bypass', valor, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: useSecureCookies,
    })
  }

  return new NextResponse(null, {
    headers: { 'Cache-Control': 'no-store', Location: rutaDeDestino(destino) },
    status: 307,
  })
}
