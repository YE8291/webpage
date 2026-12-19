import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Imagen } from '../../../../components/Imagen'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { areasPorDivision, esMedia } from '../../../../lib/datos'
import { metadatosPagina } from '../../../../lib/metadatos'
import { ruta } from '../../../../lib/url'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang)
  return metadatosPagina({
    camino: '/areas',
    descripcion: t.areas.metaDescripcion,
    idioma: lang,
    titulo: t.areas.titulo,
  })
}

export default async function Areas({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)
  const divisiones = await areasPorDivision(lang)

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.areas.titulo}</h1>
          <p className="lead">{t.areas.intro}</p>
        </div>
      </header>

      {divisiones.length === 0 ? (
        <section className="seccion">
          <div className="contenedor">
            <p className="vacio">{t.areas.vacio}</p>
          </div>
        </section>
      ) : (
        divisiones.map(({ areas, division }, i) => (
          <section
            aria-labelledby={`division-${division.id}`}
            className={`seccion division-bloque${i % 2 === 1 ? ' seccion--suave' : ''}`}
            key={division.id}
          >
            <div className="contenedor division-bloque__rejilla">
              <div className="division-bloque__cabeza">
                <h2 id={`division-${division.id}`}>{division.nombre}</h2>
                {division.descripcion ? <p>{division.descripcion}</p> : null}
              </div>
              <ul className="areas-lista">
                {areas.map((a) => {
                  const portada = esMedia(a.portada) && a.portada.url ? a.portada : null
                  return (
                    <li className="area" key={a.id}>
                      {portada ? (
                        <div className="area__foto">
                          <Imagen media={portada} proporcion="4x3" sizes="(min-width: 60rem) 24rem, 100vw" />
                        </div>
                      ) : null}
                      <div className="area__texto">
                        <h3>
                          <Link href={ruta(lang, `areas/${a.slug}`)} prefetch={false}>
                            {a.nombre}
                          </Link>
                        </h3>
                        {a.resumen ? <p>{a.resumen}</p> : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        ))
      )}
    </>
  )
}
