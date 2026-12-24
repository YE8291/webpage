import Link from 'next/link'

import { textos, type Idioma } from '../i18n/diccionario'
import { esMedia, obtenerConfiguracion } from '../lib/datos'
import { enlaceSeguro, ruta } from '../lib/url'
import { fuenteLogo } from './Imagen'
import { Bumper } from './Bumper'

export async function Pie({ idioma }: { idioma: Idioma }) {
  const t = textos(idioma)
  const c = await obtenerConfiguracion(idioma)
  const nombre = c?.nombreEquipo ?? 'Golden Yellow Experience 8291'
  const numero = c?.numeroEquipo ?? 8291
  const logo = esMedia(c?.logo) && c.logo.url ? c.logo : null
  const fuente = logo ? fuenteLogo(logo) : null
  const mapa = enlaceSeguro(c?.mapaURL)
  const redes = [
    { etiqueta: t.pie.instagram, url: enlaceSeguro(c?.redes?.instagram) },
    { etiqueta: t.pie.facebook, url: enlaceSeguro(c?.redes?.facebook) },
    { etiqueta: t.pie.tiktok, url: enlaceSeguro(c?.redes?.tiktok) },
    { etiqueta: t.pie.youtube, url: enlaceSeguro(c?.redes?.youtube) },
  ].filter((r): r is { etiqueta: string; url: string } => Boolean(r.url))

  return (
    <footer className="pie superficie-inversa">
      <div className="contenedor pie__rejilla">
        <div className="pie__marca">
          {logo && fuente ? (
            <img
              alt={nombre}
              className="pie__logo"
              height={fuente?.alto}
              src={fuente?.src}
              width={fuente?.ancho}
            />
          ) : (
            <Bumper etiqueta={`${nombre}, ${numero}`} numero={numero} tamano="pequeno" />
          )}
          <p className="pie__nombre">{nombre}</p>
          {c?.lema ? <p className="pie__lema">{c.lema}</p> : null}
        </div>

        <div>
          <h2 className="pie__titulo">{t.pie.enlaces}</h2>
          <ul className="pie__enlaces">
            <li>
              <Link href={ruta(idioma, 'unete')} prefetch={false}>
                {t.pie.unete}
              </Link>
            </li>
            <li>
              <Link href={ruta(idioma, 'patrocinanos')} prefetch={false}>
                {t.pie.patrocinanos}
              </Link>
            </li>
            <li>
              <Link href={ruta(idioma, 'privacidad')} prefetch={false}>
                {t.pie.privacidad}
              </Link>
            </li>
            {(['terminos', 'terceros', 'cookies'] as const).map((pagina) => (
              <li key={pagina}>
                <Link href={ruta(idioma, pagina)} prefetch={false}>
                  {t.pie[pagina]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {c?.email || c?.direccion ? (
          <div>
            <h2 className="pie__titulo">{t.pie.contacto}</h2>
            {c?.email ? (
              <p>
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </p>
            ) : null}
            {c?.direccion ? (
              <p className="pie__direccion">
                <span className="sr-only">{t.pie.direccion}: </span>
                {c.direccion}
              </p>
            ) : null}
            {mapa ? (
              <p>
                <a href={mapa} rel="noopener noreferrer" target="_blank">
                  {t.pie.verMapa}
                  <span className="sr-only"> {t.comun.abreEnOtraPestana}</span>
                </a>
              </p>
            ) : null}
          </div>
        ) : null}

        {redes.length > 0 ? (
          <div>
            <h2 className="pie__titulo">{t.pie.redes}</h2>
            <ul className="pie__redes">
              {redes.map((r) => (
                <li key={r.etiqueta}>
                  <a href={r.url} rel="noopener noreferrer" target="_blank">
                    {r.etiqueta}
                    <span className="sr-only"> {t.comun.abreEnOtraPestana}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <div className="contenedor pie__linea">
        <div className="pie__base">
        <p>
          © {new Date().getFullYear()} {nombre}. {t.pie.derechos}
        </p>
        </div>
      </div>
    </footer>
  )
}
