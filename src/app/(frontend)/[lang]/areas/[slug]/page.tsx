import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Imagen } from '../../../../../components/Imagen'
import { TextoRico, tieneTextoRico } from '../../../../../components/TextoRico'
import { esIdioma, textos } from '../../../../../i18n/diccionario'
import { esMedia, esObjeto, obtenerArea } from '../../../../../lib/datos'
import { metadatosPagina } from '../../../../../lib/metadatos'
import { ruta } from '../../../../../lib/url'
import type { Divisione, Media } from '../../../../../payload-types'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) return {}
  const area = await obtenerArea(lang, slug)
  if (!area) return { title: textos(lang).noEncontrada.titulo }
  return metadatosPagina({
    camino: `/areas/${slug}`,
    descripcion: area.resumen,
    idioma: lang,
    imagen: area.portada,
    titulo: area.nombre,
  })
}

export default async function AreaDetalle({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) notFound()
  const area = await obtenerArea(lang, slug)
  if (!area) notFound()
  const t = textos(lang)

  const division = esObjeto<Divisione>(area.division) ? area.division : null
  const portada = esMedia(area.portada) && area.portada.url ? area.portada : null
  const galeria = (area.galeria ?? []).filter((m): m is Media => esMedia(m) && Boolean(m.url))
  const acciones = (area.actividadesQueRealiza ?? []).filter((x) => x.texto)

  return (
    <article>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <p className="migas">
            <Link href={ruta(lang, 'areas')} prefetch={false}>
              {t.comun.volverAreas}
            </Link>
            {division ? <span> / {division.nombre}</span> : null}
          </p>
          <h1>{area.nombre}</h1>
          {area.resumen ? <p className="lead">{area.resumen}</p> : null}
        </div>
      </header>

      {portada ? (
        <div className="contenedor portada-detalle">
          <Imagen media={portada} prioridad proporcion="16x9" sizes="(min-width: 76rem) 72rem, 100vw" />
        </div>
      ) : null}

      <div className="contenedor detalle">
        {acciones.length > 0 ? (
          <section aria-labelledby="que-hace" className="detalle__bloque">
            <h2 id="que-hace">{t.areas.queHace}</h2>
            <ul className="lista-reglas">
              {acciones.map((a, i) => (
                <li key={a.id ?? i}>{a.texto}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {tieneTextoRico(area.descripcion) ? (
          <div className="detalle__bloque">
            <TextoRico datos={area.descripcion} />
          </div>
        ) : null}
      </div>

      {galeria.length > 0 ? (
        <section aria-labelledby="galeria" className="seccion seccion--suave">
          <div className="contenedor">
            <h2 id="galeria">{t.comun.galeria}</h2>
            <ul className="galeria">
              {galeria.map((m) => (
                <li key={m.id}>
                  <Imagen media={m} proporcion="4x3" sizes="(min-width: 60rem) 24rem, (min-width: 40rem) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  )
}
