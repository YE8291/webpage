import { notFound } from 'next/navigation'

import { TarjetaPatrocinador } from '../../../../components/Patrocinador'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { listarNiveles, patrocinadoresPorNivel } from '../../../../lib/datos'
import { colorSeguro } from '../../../../lib/color'
import { metadatosPagina } from '../../../../lib/metadatos'
import { obtenerConfiguracion } from '../../../../lib/datos'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang)
  return metadatosPagina({
    camino: '/patrocinadores',
    descripcion: t.patrocinadores.metaDescripcion,
    idioma: lang,
    titulo: t.patrocinadores.titulo,
  })
}

export default async function Patrocinadores({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)
  const [grupos, niveles, c] = await Promise.all([
    patrocinadoresPorNivel(lang, false),
    listarNiveles(lang),
    obtenerConfiguracion(lang),
  ])
  const email = c?.email ?? null

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.patrocinadores.titulo}</h1>
          <p className="lead">{t.patrocinadores.intro}</p>
        </div>
      </header>

      {grupos.length === 0 ? (
        <section className="seccion">
          <div className="contenedor">
            <p className="vacio">{t.patrocinadores.sinPatrocinadores}</p>
          </div>
        </section>
      ) : (
        grupos.map(({ nivel, patrocinadores, rango }) => {
          const color = colorSeguro(nivel.color)
          return (
            <section
              aria-labelledby={`nivel-${nivel.id}`}
              className={`seccion nivel nivel--${Math.min(rango, 2)}${rango % 2 === 1 ? ' seccion--suave' : ''}`}
              key={nivel.id}
            >
              <div className="contenedor">
                <h2
                  className="nivel__titulo"
                  id={`nivel-${nivel.id}`}
                  style={color ? ({ '--nivel': color } as React.CSSProperties) : undefined}
                >
                  <span aria-hidden="true" className="nivel__marca" />
                  {nivel.nombre}
                </h2>
                <ul className={`patros patros--${Math.min(rango, 2)}`}>
                  {patrocinadores.map((p) => (
                    <TarjetaPatrocinador idioma={lang} key={p.id} patrocinador={p} rango={rango} />
                  ))}
                </ul>
              </div>
            </section>
          )
        })
      )}

      <section aria-labelledby="patrocinanos" className="seccion superficie-primaria" id="patrocinanos">
        <div className="contenedor">
          <div className="seccion__cabeza">
            <h2 id="patrocinanos">{t.patrocinadores.patrocinanos}</h2>
            <p className="lead">{t.patrocinadores.patrocinanosIntro}</p>
          </div>
          {niveles.length > 0 ? (
            <ul className="beneficios">
              {niveles.map((nivel) => {
                const lista = (nivel.beneficios ?? []).filter((b) => b.texto)
                return (
                  <li className="beneficios__nivel" key={nivel.id}>
                    <h3>{nivel.nombre}</h3>
                    {lista.length > 0 ? (
                      <ul className="beneficios__lista">
                        {lista.map((b, i) => (
                          <li key={b.id ?? i}>{b.texto}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{t.patrocinadores.sinBeneficios}</p>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : null}
          <p className="beneficios__contacto">
            {email ? (
              <>
                {t.patrocinadores.escribenos}{' '}
                <a
                  className="boton"
                  href={`mailto:${email}?subject=${encodeURIComponent(textos(lang).cta.patrocinarAsunto)}`}
                >
                  {email}
                </a>
              </>
            ) : (
              t.patrocinadores.contactoSinCorreo
            )}
          </p>
        </div>
      </section>
    </>
  )
}
