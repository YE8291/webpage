import { notFound } from 'next/navigation'

import { FilaActividad } from '../../../../components/Piezas'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { listarActividadesPasadas, listarActividadesProximas } from '../../../../lib/datos'
import { metadatosPagina } from '../../../../lib/metadatos'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang)
  return metadatosPagina({
    camino: '/actividades',
    descripcion: t.actividades.metaDescripcion,
    idioma: lang,
    titulo: t.actividades.titulo,
  })
}

export default async function Actividades({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)
  const [proximas, pasadas] = await Promise.all([
    listarActividadesProximas(lang, 100),
    listarActividadesPasadas(lang, 60),
  ])

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.actividades.titulo}</h1>
          <p className="lead">{t.actividades.intro}</p>
        </div>
      </header>

      <section aria-labelledby="proximas" className="seccion">
        <div className="contenedor">
          <h2 className="seccion__titulo" id="proximas">
            {t.actividades.proximas}
          </h2>
          {proximas.length > 0 ? (
            <ul className="actividades">
              {proximas.map((a) => (
                <FilaActividad actividad={a} idioma={lang} key={a.id} />
              ))}
            </ul>
          ) : (
            <p className="vacio">
              {pasadas.length === 0 ? t.actividades.sinActividades : t.actividades.sinProximas}
            </p>
          )}
        </div>
      </section>

      {pasadas.length > 0 ? (
        <section aria-labelledby="pasadas" className="seccion seccion--suave seccion--pasadas">
          <div className="contenedor">
            <h2 className="seccion__titulo" id="pasadas">
              {t.actividades.pasadas}
            </h2>
            <ul className="actividades actividades--pasadas">
              {pasadas.map((a) => (
                <FilaActividad actividad={a} compacta idioma={lang} key={a.id} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  )
}
