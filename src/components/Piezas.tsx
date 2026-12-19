import Link from 'next/link'
import type { ReactNode } from 'react'

import { textos, type Idioma } from '../i18n/diccionario'
import { diaMes, horaCorta, isoParaTime } from '../lib/fecha'
import { esMedia } from '../lib/datos'
import { esExterna, ruta } from '../lib/url'
import type { Actividade } from '../payload-types'
import { Imagen } from './Imagen'

/** Enlace a otro sitio: abre en otra pestaña, con rel seguro y aviso para lectores de pantalla. */
export function EnlaceExterno({
  children,
  className,
  href,
  idioma,
}: {
  children: ReactNode
  className?: string
  href: string
  idioma: Idioma
}) {
  return (
    <a className={className} href={href} rel="noopener noreferrer" target="_blank">
      {children}
      <span className="sr-only"> {textos(idioma).comun.abreEnOtraPestana}</span>
    </a>
  )
}

/** Enlace del sitio o externo según la dirección. */
export function EnlaceAuto({
  children,
  className,
  href,
  idioma,
}: {
  children: ReactNode
  className?: string
  href: string
  idioma: Idioma
}) {
  if (esExterna(href)) {
    return (
      <EnlaceExterno className={className} href={href} idioma={idioma}>
        {children}
      </EnlaceExterno>
    )
  }
  return (
    <Link className={className} href={ruta(idioma, href)} prefetch={false}>
      {children}
    </Link>
  )
}

/** Divide un texto plano en párrafos (separados por línea en blanco). */
export function Parrafos({ className, texto }: { className?: string; texto: string | null | undefined }) {
  const partes = (texto ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (partes.length === 0) return null
  return (
    <div className={className}>
      {partes.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}

/** Fecha destacada: día en grande, mes y año debajo. */
export function BloqueFecha({ fecha, idioma }: { fecha: string; idioma: Idioma }) {
  const f = diaMes(fecha, idioma)
  return (
    <time className="fecha" dateTime={isoParaTime(fecha)}>
      <span className="fecha__dia">{f.dia}</span>
      <span className="fecha__mes">{f.mes}</span>
      <span className="fecha__anio">{f.anio}</span>
    </time>
  )
}

/** Fila de una actividad en un listado: la fecha es lo primero que se ve. */
export function FilaActividad({
  actividad,
  compacta = false,
  idioma,
}: {
  actividad: Actividade
  compacta?: boolean
  idioma: Idioma
}) {
  const portada = esMedia(actividad.portada) ? actividad.portada : null
  const meta = [horaCorta(actividad.fechaInicio, idioma), actividad.lugar].filter(Boolean).join(' · ')
  return (
    <li className={`actividad${compacta ? ' actividad--compacta' : ''}`}>
      <BloqueFecha fecha={actividad.fechaInicio} idioma={idioma} />
      <div className="actividad__cuerpo">
        <h3 className="actividad__titulo">
          <Link href={ruta(idioma, `actividades/${actividad.slug}`)} prefetch={false}>
            {actividad.titulo}
          </Link>
        </h3>
        <p className="actividad__meta">{meta}</p>
        {!compacta && actividad.resumen ? <p className="actividad__resumen">{actividad.resumen}</p> : null}
      </div>
      {portada && !compacta ? (
        <div className="actividad__foto">
          <Imagen media={portada} proporcion="4x3" sizes="(min-width: 60rem) 20rem, 100vw" />
        </div>
      ) : null}
    </li>
  )
}
