import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '../../../components/JsonLd'
import { Bumper } from '../../../components/Bumper'
import { Imagen, Logotipo } from '../../../components/Imagen'
import { tamanoNombre } from '../../../components/Patrocinador'
import { EnlaceAuto, EnlaceExterno, FilaActividad, Parrafos } from '../../../components/Piezas'
import { esIdioma, textos } from '../../../i18n/diccionario'
import {
  areasPorDivision,
  esMedia,
  listarActividadesProximas,
  obtenerConfiguracion,
  obtenerInicio,
  patrocinadoresPorNivel,
} from '../../../lib/datos'
import { env } from '../../../env'
import { organizacionJsonLd } from '../../../lib/jsonld'
import { metadatosPagina } from '../../../lib/metadatos'
import { enlaceSeguro, ruta } from '../../../lib/url'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const [c, inicio] = await Promise.all([obtenerConfiguracion(lang), obtenerInicio(lang)])
  return metadatosPagina({
    absoluto: true,
    camino: '',
    descripcion: inicio?.heroTexto ?? c?.lema,
    idioma: lang,
    imagen: inicio?.heroImagen,
    titulo: c?.nombreEquipo ?? 'Golden Yellow Experience 8291',
  })
}

export default async function Inicio({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)

  const [c, inicio] = await Promise.all([obtenerConfiguracion(lang), obtenerInicio(lang)])
  const mostrarActividades = inicio?.mostrarActividadesProximas !== false
  const mostrarPatrocinadores = inicio?.mostrarPatrocinadoresDestacados !== false
  const [divisiones, proximas, patrocinadores] = await Promise.all([
    areasPorDivision(lang),
    mostrarActividades ? listarActividadesProximas(lang, 3) : Promise.resolve([]),
    mostrarPatrocinadores ? patrocinadoresPorNivel(lang, true) : Promise.resolve([]),
  ])

  const nombre = c?.nombreEquipo ?? 'Golden Yellow Experience 8291'
  const numero = c?.numeroEquipo ?? 8291
  const heroImagen = esMedia(inicio?.heroImagen) && inicio.heroImagen.url ? inicio.heroImagen : null
  const botonURL = enlaceSeguro(inicio?.heroBotonURL)
  const cifras = (inicio?.cifras ?? []).filter((x) => x.valor && x.etiqueta)
  const hayQuienesSomos = Boolean(inicio?.quienesSomos?.trim()) || cifras.length > 0

  const logoUrl = esMedia(c?.logo) && c.logo.url ? new URL(c.logo.url, env.serverURL).toString() : null

  return (
    <>
      <JsonLd
        datos={organizacionJsonLd({
          descripcion: c?.lema,
          direccion: c?.direccion,
          email: c?.email,
          logo: logoUrl,
          nombre: nombre,
          redes: c?.redes,
          url: new URL(ruta(lang), env.serverURL).toString(),
        })}
      />
      <section className="hero superficie-primaria">
        <div className={`hero__rejilla${heroImagen ? ' hero__rejilla--con-foto' : ''}`}>
          <div className="hero__texto">
            <Bumper etiqueta={`${nombre}, ${numero}`} numero={numero} tamano="grande" />
            <h1 className="hero__titulo">{inicio?.heroTitulo ?? nombre}</h1>
            {inicio?.heroTexto ? <p className="lead hero__lead">{inicio.heroTexto}</p> : null}
            {inicio?.heroBotonTexto && botonURL ? (
              <p className="hero__accion">
                <EnlaceAuto className="boton" href={botonURL} idioma={lang}>
                  {inicio.heroBotonTexto}
                </EnlaceAuto>
              </p>
            ) : null}
          </div>
          {heroImagen ? (
            <div className="hero__foto">
              <Imagen
                media={heroImagen}
                prioridad
                proporcion="libre"
                sizes="(min-width: 60rem) 50vw, 100vw"
              />
            </div>
          ) : null}
        </div>
      </section>

      {hayQuienesSomos ? (
        <section aria-labelledby="quienes" className="seccion">
          <div className="contenedor quienes">
            <div className="quienes__texto">
              <h2 id="quienes">{t.inicio.quienesSomos}</h2>
              <Parrafos className="prosa prosa--grande" texto={inicio?.quienesSomos} />
            </div>
            {cifras.length > 0 ? (
              <div className="quienes__cifras">
                <h3 className="sr-only">{t.inicio.cifras}</h3>
                <dl className="cifras">
                  {cifras.map((x, i) => (
                    <div className="cifras__item" key={x.id ?? i}>
                      <dt>{x.etiqueta}</dt>
                      <dd>{x.valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {divisiones.length > 0 ? (
        <section aria-labelledby="divisiones" className="seccion superficie-inversa">
          <div className="contenedor">
            <div className="seccion__cabeza">
              <h2 id="divisiones">{t.inicio.divisiones}</h2>
              <p className="lead">{t.inicio.divisionesIntro}</p>
            </div>
            <div className="divisiones">
              {divisiones.map(({ areas, division }) => (
                <div className="division" key={division.id}>
                  <h3 className="division__nombre">{division.nombre}</h3>
                  {division.descripcion ? <p className="division__texto">{division.descripcion}</p> : null}
                  <ul className="division__areas">
                    {areas.map((a) => (
                      <li key={a.id}>
                        <Link className="area-fila" href={ruta(lang, `areas/${a.slug}`)} prefetch={false}>
                          <span className="area-fila__nombre">{a.nombre}</span>
                          {a.resumen ? <span className="area-fila__resumen">{a.resumen}</span> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="seccion__pie">
              <Link className="enlace-flecha" href={ruta(lang, 'areas')} prefetch={false}>
                {t.inicio.verAreas}
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      {proximas.length > 0 ? (
        <section aria-labelledby="proximas" className="seccion">
          <div className="contenedor">
            <div className="seccion__cabeza">
              <h2 id="proximas">{t.inicio.proximas}</h2>
            </div>
            <ul className="actividades">
              {proximas.map((a) => (
                <FilaActividad actividad={a} idioma={lang} key={a.id} />
              ))}
            </ul>
            <p className="seccion__pie">
              <Link className="enlace-flecha" href={ruta(lang, 'actividades')} prefetch={false}>
                {t.comun.verTodasActividades}
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      {patrocinadores.length > 0 ? (
        <section aria-labelledby="apoyo" className="seccion seccion--suave">
          <div className="contenedor">
            <div className="seccion__cabeza">
              <h2 id="apoyo">{t.inicio.patrocinadores}</h2>
            </div>
            <ul className="logos">
              {patrocinadores
                .flatMap((g) => g.patrocinadores.map((p) => ({ p, rango: g.rango })))
                .map(({ p, rango }) => {
                  const logo = esMedia(p.logo) && p.logo.url ? p.logo : null
                  const web = enlaceSeguro(p.sitioWeb)
                  const contenido = logo ? (
                    <Logotipo media={logo} sizes="(min-width: 60rem) 16rem, 45vw" />
                  ) : (
                    <span className={`logos__nombre logos__nombre--${tamanoNombre(p.nombre)}`}>{p.nombre}</span>
                  )
                  return (
                    <li className={`logos__celda logos__celda--${Math.min(rango, 2)}`} key={p.id}>
                      {web ? (
                        <EnlaceExterno href={web} idioma={lang}>
                          {contenido}
                          {logo ? <span className="sr-only">{p.nombre}</span> : null}
                        </EnlaceExterno>
                      ) : (
                        <>
                          {contenido}
                          {logo ? <span className="sr-only">{p.nombre}</span> : null}
                        </>
                      )}
                    </li>
                  )
                })}
            </ul>
            <p className="seccion__pie">
              <Link className="enlace-flecha" href={ruta(lang, 'patrocinadores')} prefetch={false}>
                {t.inicio.verPatrocinadores}
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="sumate" className="seccion superficie-primaria cta">
        <div className="contenedor">
          <h2 className="cta__titulo" id="sumate">
            {t.cta.titulo}
          </h2>
          <div className="cta__rejilla">
            <div>
              <h3>{t.cta.unirmeTitulo}</h3>
              <p>{t.cta.unirmeTexto}</p>
              <p>
                <Link className="boton" href={ruta(lang, 'unete')} prefetch={false}>
                  {t.cta.unirmeBoton}
                </Link>
              </p>
            </div>
            <div>
              <h3>{t.cta.patrocinarTitulo}</h3>
              <p>{t.cta.patrocinarTexto}</p>
              <p className="cta__acciones">
                <Link className="boton" href={ruta(lang, 'patrocinanos')} prefetch={false}>
                  {t.cta.patrocinarBoton}
                </Link>
                <Link className="enlace-flecha" href={`${ruta(lang, 'patrocinadores')}#patrocinanos`} prefetch={false}>
                  {t.cta.verNiveles}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
