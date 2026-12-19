import { headers } from 'next/headers'

import { textos, type Idioma } from '../i18n/diccionario'
import { usuarioVistaPrevia } from '../lib/datos'
import { destinoDeRuta } from '../lib/vistaPrevia'

/** Barra visible solo para personal con sesión y vista previa activa. */
export async function BarraVistaPrevia({ idioma }: { idioma: Idioma }) {
  const usuario = await usuarioVistaPrevia()
  if (!usuario) return null
  const t = textos(idioma)
  const ruta = (await headers()).get('x-ruta')
  const destino = destinoDeRuta(ruta)
  const q = new URLSearchParams({ idioma })
  if (destino) {
    q.set('coleccion', destino.coleccion)
    if (destino.slug) q.set('slug', destino.slug)
  } else q.set('coleccion', 'inicio')
  return (
    <div className="barra-previa" role="region" aria-label={t.vistaPrevia.etiqueta}>
      <p>
        <strong>{t.vistaPrevia.etiqueta}.</strong> {t.vistaPrevia.aviso}
      </p>
      <a href={`/vista-previa/salir?${q.toString()}`}>{t.vistaPrevia.salir}</a>
    </div>
  )
}
