import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Imagen } from '../../../../../components/Imagen'
import { EnlaceExterno } from '../../../../../components/Piezas'
import { TextoRico, tieneTextoRico } from '../../../../../components/TextoRico'
import { VideoYouTube } from '../../../../../components/VideoYouTube'
import { esIdioma, textos } from '../../../../../i18n/diccionario'
import { esMedia, esObjeto, obtenerRobot } from '../../../../../lib/datos'
import { metadatosPagina } from '../../../../../lib/metadatos'
import { enlaceSeguro, idYouTube, ruta } from '../../../../../lib/url'
import type { Media, Temporada } from '../../../../../payload-types'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) return {}
  const r = await obtenerRobot(lang, slug)
  if (!r) return { title: textos(lang).noEncontrada.titulo }
  const temp = esObjeto<Temporada>(r.temporada) ? r.temporada : null
  return metadatosPagina({
    camino: `/robots/${slug}`,
    descripcion: temp ? `${r.nombre}, ${etiquetaTemporada(lang, temp.anio)}` : r.nombre,
    idioma: lang,
    imagen: r.portada,
    titulo: r.nombre,
  })
}

const etiquetaTemporada = (lang: 'es' | 'en', anio: number) => `${textos(lang).robots.temporada} ${anio}`

export default async function RobotDetalle({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) notFound()
  const r = await obtenerRobot(lang, slug)
  if (!r) notFound()
  const tx = textos(lang)

  const temp = esObjeto<Temporada>(r.temporada) ? r.temporada : null
  const portada = esMedia(r.portada) && r.portada.url ? r.portada : null
  const galeria = (r.galeria ?? []).filter((m): m is Media => esMedia(m) && Boolean(m.url))
  const specs = (r.especificaciones ?? []).filter((e) => e.etiqueta && e.valor)
  const video = enlaceSeguro(r.videoURL)
  const idVideo = video ? idYouTube(video) : null

  return (
    <article>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <p className="migas">
            <Link href={ruta(lang, 'robots')} prefetch={false}>
              {tx.comun.volverRobots}
            </Link>
            {temp ? <span> / {etiquetaTemporada(lang, temp.anio)}</span> : null}
          </p>
          <h1>{r.nombre}</h1>
          {temp?.nombreJuego ? <p className="lead">{temp.nombreJuego}</p> : null}
        </div>
      </header>

      {portada ? (
        <div className="contenedor portada-detalle">
          <Imagen media={portada} prioridad proporcion="16x9" sizes="(min-width: 76rem) 72rem, 100vw" />
        </div>
      ) : null}

      <div className="contenedor detalle detalle--doble">
        {tieneTextoRico(r.descripcion) ? (
          <div className="detalle__bloque">
            <TextoRico datos={r.descripcion} />
          </div>
        ) : null}
        {specs.length > 0 ? (
          <section aria-labelledby="specs" className="detalle__bloque">
            <h2 id="specs">{tx.robots.especificaciones}</h2>
            <dl className="specs">
              {specs.map((e, i) => (
                <div key={e.id ?? i}>
                  <dt>{e.etiqueta}</dt>
                  <dd>{e.valor}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </div>

      {video ? (
        <section aria-labelledby="video" className="seccion seccion--suave">
          <div className="contenedor">
            <h2 id="video">{tx.robots.video}</h2>
            {idVideo ? (
              <VideoYouTube
                id={idVideo}
                textos={{ abrirEn: tx.video.abrirEn, aviso: tx.video.aviso, cargar: tx.video.cargar, titulo: tx.video.titulo }}
                urlOriginal={video}
              />
            ) : (
              <p>
                <EnlaceExterno className="boton" href={video} idioma={lang}>
                  {tx.video.abrir}
                </EnlaceExterno>
              </p>
            )}
          </div>
        </section>
      ) : null}

      {galeria.length > 0 ? (
        <section aria-labelledby="galeria" className="seccion">
          <div className="contenedor">
            <h2 id="galeria">{tx.comun.galeria}</h2>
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
