import { cookies, draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

import { useSecureCookies } from '../../../../env'
import { leerDestino, rutaDeDestino } from '../../../../lib/vistaPrevia'

// Desactiva la vista previa y vuelve a la página pública. Igual que al entrar, la dirección se
// arma desde valores validados.
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams
  const destino = leerDestino({ coleccion: p.get('coleccion'), idioma: p.get('idioma'), slug: p.get('slug') })

  const modo = await draftMode()
  modo.disable()
  const almacen = await cookies()
  almacen.set('__prerender_bypass', '', { httpOnly: true, maxAge: 0, path: '/', sameSite: 'lax', secure: useSecureCookies })

  return new NextResponse(null, {
    headers: { 'Cache-Control': 'no-store', Location: destino ? rutaDeDestino(destino) : '/es' },
    status: 307,
  })
}
