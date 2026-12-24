import { notFound } from 'next/navigation'

import { esIdioma, textos } from '../i18n/diccionario'
import { obtenerConfiguracion } from '../lib/datos'
import { metadatosPagina } from '../lib/metadatos'
import { TextoRico, tieneTextoRico } from './TextoRico'

type Pagina = 'cookies' | 'terceros' | 'terminos'
type Props = { params: Promise<{ lang: string }> }

const campos = { cookies: 'cookies', terceros: 'serviciosTerceros', terminos: 'terminosUso' } as const

export async function metadatosLegal(pagina: Pagina, { params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang).legal[pagina]
  return metadatosPagina({ camino: `/${pagina}`, descripcion: t.metaDescripcion, idioma: lang, titulo: t.titulo })
}

/** Términos, servicios de terceros y cookies: un texto de Configuración, pestaña Legal. */
export async function PaginaLegal({ pagina, params }: Props & { pagina: Pagina }) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const { legal } = textos(lang)
  const c = await obtenerConfiguracion(lang)
  const datos = c?.[campos[pagina]] as never

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{legal[pagina].titulo}</h1>
          <p className="lead">{legal[pagina].intro}</p>
        </div>
      </header>
      <section className="seccion">
        <div className="contenedor">
          <div className="columna-angosta">
            {tieneTextoRico(datos) ? (
              <TextoRico datos={datos} />
            ) : (
              <>
                <p className="vacio">{legal.vacio}</p>
                {c?.email ? (
                  <p>
                    {legal.vacioContacto} <a href={`mailto:${c.email}`}>{c.email}</a>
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
