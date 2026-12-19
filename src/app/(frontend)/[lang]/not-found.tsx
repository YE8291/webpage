import Link from 'next/link'
import { headers } from 'next/headers'

import { esIdioma, textos } from '../../../i18n/diccionario'
import { ruta } from '../../../lib/url'

export default async function NoEncontrada() {
  const h = await headers()
  const lang = esIdioma(h.get('x-lang')) ? (h.get('x-lang') as 'es' | 'en') : 'es'
  const t = textos(lang)
  return (
    <section className="pagina-cabeza pagina-404">
      <div className="contenedor">
        <h1>{t.noEncontrada.titulo}</h1>
        <p className="lead">{t.noEncontrada.texto}</p>
        <p>
          <Link className="boton" href={ruta(lang)} prefetch={false}>
            {t.noEncontrada.irInicio}
          </Link>
        </p>
      </div>
    </section>
  )
}
