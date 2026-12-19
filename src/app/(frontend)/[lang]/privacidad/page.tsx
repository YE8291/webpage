import { notFound } from 'next/navigation'

import { TextoRico, tieneTextoRico } from '../../../../components/TextoRico'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { obtenerConfiguracion } from '../../../../lib/datos'
import { metadatosPagina } from '../../../../lib/metadatos'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang).privacidad
  return metadatosPagina({
    camino: '/privacidad',
    descripcion: t.metaDescripcion,
    idioma: lang,
    titulo: t.titulo,
  })
}

export default async function Privacidad({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang).privacidad
  const c = await obtenerConfiguracion(lang)
  const aviso = c?.avisoPrivacidad
  const hayAviso = tieneTextoRico(aviso as never)

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{t.titulo}</h1>
          <p className="lead">{t.intro}</p>
        </div>
      </header>
      <section className="seccion">
        <div className="contenedor">
          <div className="columna-angosta">
          {hayAviso ? (
            <TextoRico datos={aviso as never} />
          ) : (
            <>
              <p className="vacio">{t.vacio}</p>
              {c?.email ? (
                <p>
                  {t.vacioContacto} <a href={`mailto:${c.email}`}>{c.email}</a>
                </p>
              ) : null}
            </>
          )}
          </div>
        </div>
      </section>
    </>
  )
}
