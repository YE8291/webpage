import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Imagen } from '../../../../../components/Imagen'
import { JsonLd } from '../../../../../components/JsonLd'
import { BloqueFecha, EnlaceExterno } from '../../../../../components/Piezas'
import { TextoRico, tieneTextoRico } from '../../../../../components/TextoRico'
import { esIdioma, textos } from '../../../../../i18n/diccionario'
import { env } from '../../../../../env'
import { esMedia, obtenerActividad, obtenerConfiguracion } from '../../../../../lib/datos'
import { eventoJsonLd } from '../../../../../lib/jsonld'
import { fechaLarga } from '../../../../../lib/fecha'
import { metadatosPagina } from '../../../../../lib/metadatos'
import { enlaceSeguro, ruta } from '../../../../../lib/url'
import type { Media } from '../../../../../payload-types'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) return {}
  const a = await obtenerActividad(lang, slug)
  if (!a) return { title: textos(lang).noEncontrada.titulo }
  return metadatosPagina({
    camino: `/actividades/${slug}`,
    descripcion: a.resumen,
    idioma: lang,
    imagen: a.portada,
    titulo: a.titulo,
  })
}

export default async function ActividadDetalle({ params }: Props) {
  const { lang, slug } = await params
  if (!esIdioma(lang)) notFound()
  const a = await obtenerActividad(lang, slug)
  if (!a) notFound()
  const t = textos(lang)

  const portada = esMedia(a.portada) && a.portada.url ? a.portada : null
  const galeria = (a.galeria ?? []).filter((m): m is Media => esMedia(m) && Boolean(m.url))
  const mapa = enlaceSeguro(a.mapaURL)
  const c = await obtenerConfiguracion(lang)
  const evento = eventoJsonLd({
    descripcion: a.resumen,
    fechaFin: a.fechaFin,
    fechaInicio: a.fechaInicio,
    imagen: portada ? new URL(portada.sizes?.large?.url ?? portada.url ?? '', env.serverURL).toString() : null,
    lugar: a.lugar,
    organizador: c?.nombreEquipo ?? 'Golden Yellow Experience',
    titulo: a.titulo,
    url: new URL(ruta(lang, `actividades/${slug}`), env.serverURL).toString(),
  })

  return (
    <article>
      <JsonLd datos={evento} />
      <header className="pagina-cabeza">
        <div className="contenedor actividad-cabeza">
          <BloqueFecha fecha={a.fechaInicio} idioma={lang} />
          <div>
            <p className="migas">
              <Link href={ruta(lang, 'actividades')} prefetch={false}>
                {t.comun.volverActividades}
              </Link>
            </p>
            <h1>{a.titulo}</h1>
            {a.resumen ? <p className="lead">{a.resumen}</p> : null}
          </div>
        </div>
      </header>

      <div className="contenedor ficha-rejilla">
        <dl className="ficha">
          <div>
            <dt>{t.comun.fecha}</dt>
            <dd>{fechaLarga(a.fechaInicio, a.fechaFin, lang)}</dd>
          </div>
          {a.lugar ? (
            <div>
              <dt>{t.comun.lugar}</dt>
              <dd>
                {a.lugar}
                {mapa ? (
                  <>
                    <br />
                    <EnlaceExterno className="enlace-flecha" href={mapa} idioma={lang}>
                      {t.comun.verMapa}
                    </EnlaceExterno>
                  </>
                ) : null}
              </dd>
            </div>
          ) : null}
          {a.costo ? (
            <div>
              <dt>{t.comun.costo}</dt>
              <dd>{a.costo}</dd>
            </div>
          ) : null}
        </dl>
        {portada ? (
          <div className="ficha-rejilla__foto">
            <Imagen media={portada} prioridad proporcion="3x2" sizes="(min-width: 60rem) 42rem, 100vw" />
          </div>
        ) : null}
      </div>

      {tieneTextoRico(a.descripcion) ? (
        <div className="contenedor detalle">
          <div className="detalle__bloque">
            <TextoRico datos={a.descripcion} />
          </div>
        </div>
      ) : null}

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
