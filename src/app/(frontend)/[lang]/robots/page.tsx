import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Imagen } from '../../../../components/Imagen'
import { esIdioma, textos, type Idioma } from '../../../../i18n/diccionario'
import { esMedia, esObjeto, listarRobots, listarTemporadas, type RobotConTemporada } from '../../../../lib/datos'
import { metadatosPagina } from '../../../../lib/metadatos'
import { ruta } from '../../../../lib/url'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang)
  return metadatosPagina({
    camino: '/robots',
    descripcion: t.robots.metaDescripcion,
    idioma: lang,
    titulo: t.robots.titulo,
  })
}

function TarjetasRobots({ idioma, robots }: { idioma: Idioma; robots: RobotConTemporada[] }) {
  return (
    <ul className="robots-lista">
      {robots.map((r) => {
        const portada = esMedia(r.portada) && r.portada.url ? r.portada : null
        return (
          <li className="robot" key={r.id}>
            {portada ? (
              <div className="robot__foto">
                <Imagen media={portada} proporcion="4x3" sizes="(min-width: 60rem) 30rem, 100vw" />
              </div>
            ) : null}
            <h4 className="robot__nombre">
              <Link href={ruta(idioma, `robots/${r.slug}`)} prefetch={false}>
                {r.nombre}
              </Link>
            </h4>
          </li>
        )
      })}
    </ul>
  )
}

export default async function Robots({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)
  const [temporadas, robots] = await Promise.all([listarTemporadas(lang), listarRobots(lang)])

  const idsVisibles = new Set(temporadas.map((x) => x.id))
  const sueltos = robots.filter(
    (r) => !(esObjeto<{ id: number }>(r.temporada) ? idsVisibles.has(r.temporada.id) : idsVisibles.has(r.temporada)),
  )

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.robots.titulo}</h1>
          <p className="lead">{t.robots.intro}</p>
        </div>
      </header>

      {temporadas.length === 0 && sueltos.length === 0 ? (
        <section className="seccion">
          <div className="contenedor">
            <p className="vacio">{t.robots.sinTemporadas}</p>
          </div>
        </section>
      ) : null}

      {temporadas.map((temp, i) => {
        const delAnio = robots.filter((r) =>
          esObjeto<{ id: number }>(r.temporada) ? r.temporada.id === temp.id : r.temporada === temp.id,
        )
        const resultados = (temp.resultados ?? []).filter((x) => x.evento && x.resultado)
        const premios = (temp.premios ?? []).filter((x) => x.nombre)
        return (
          <section
            aria-labelledby={`temporada-${temp.id}`}
            className={`seccion temporada${i % 2 === 1 ? ' seccion--suave' : ''}`}
            key={temp.id}
          >
            <div className="contenedor temporada__rejilla">
              <div className="temporada__cabeza">
                <h2 id={`temporada-${temp.id}`}>
                  <span className="temporada__anio">{temp.anio}</span>
                  <span className="sr-only"> {t.robots.temporada}</span>
                </h2>
                {temp.nombreJuego ? (
                  <p className="temporada__juego">
                    <span className="sr-only">{t.robots.juego}: </span>
                    {temp.nombreJuego}
                  </p>
                ) : null}
                {temp.resumen ? <p>{temp.resumen}</p> : null}
                {resultados.length > 0 ? (
                  <>
                    <h3>{t.robots.resultados}</h3>
                    <dl className="resultados">
                      {resultados.map((x, k) => (
                        <div key={x.id ?? k}>
                          <dt>{x.evento}</dt>
                          <dd>{x.resultado}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : null}
                {premios.length > 0 ? (
                  <>
                    <h3>{t.robots.premios}</h3>
                    <ul className="premios">
                      {premios.map((x, k) => (
                        <li key={x.id ?? k}>
                          <strong>{x.nombre}</strong>
                          {x.evento ? <span> {x.evento}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
              <div className="temporada__robots">
                {delAnio.length > 0 ? (
                  <TarjetasRobots idioma={lang} robots={delAnio} />
                ) : (
                  <p className="vacio">{t.robots.sinRobots}</p>
                )}
              </div>
            </div>
          </section>
        )
      })}

      {sueltos.length > 0 ? (
        <section aria-labelledby="otros" className="seccion">
          <div className="contenedor">
            <h2 id="otros">{t.robots.otrosRobots}</h2>
            <TarjetasRobots idioma={lang} robots={sueltos} />
          </div>
        </section>
      ) : null}
    </>
  )
}
