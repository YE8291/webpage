import { notFound } from 'next/navigation'

import { EnlaceExterno } from '../../../../components/Piezas'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { obtenerHerramientas } from '../../../../lib/datos'
import { metadatosPagina } from '../../../../lib/metadatos'
import { enlaceSeguro } from '../../../../lib/url'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const herramientas = await obtenerHerramientas(lang)
  if (!herramientas) return { title: textos(lang).noEncontrada.titulo }
  const t = textos(lang)
  return metadatosPagina({
    camino: '/herramientas',
    descripcion: t.herramientas.metaDescripcion,
    idioma: lang,
    titulo: t.herramientas.titulo,
  })
}

export default async function Herramientas({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const herramientas = await obtenerHerramientas(lang)
  // Sección apagada en Configuración: la página no existe para nadie.
  if (!herramientas) notFound()
  const t = textos(lang)

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.herramientas.titulo}</h1>
          <p className="lead">{t.herramientas.intro}</p>
        </div>
      </header>
      <section className="seccion">
        <div className="contenedor">
          {herramientas.length === 0 ? (
            <p className="vacio">{t.herramientas.vacio}</p>
          ) : (
            <ul className="herramientas">
              {herramientas.map((h) => {
                const url = enlaceSeguro(h.url)
                return (
                  <li className="herramienta" id={`herramienta-${h.id}`} key={h.id}>
                    <h2>{h.nombre}</h2>
                    <p className="herramienta__estado">
                      {h.estado === 'disponible' ? t.herramientas.disponible : t.herramientas.enDesarrollo}
                    </p>
                    {h.descripcion ? <p>{h.descripcion}</p> : null}
                    {url && /^https?:/i.test(url) ? (
                      <p>
                        <EnlaceExterno className="boton" href={url} idioma={lang}>
                          {t.herramientas.abrir}
                        </EnlaceExterno>
                      </p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
