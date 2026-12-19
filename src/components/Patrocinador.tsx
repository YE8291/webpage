import { textos, type Idioma } from '../i18n/diccionario'
import { esMedia } from '../lib/datos'
import { enlaceSeguro, telefonoParaEnlace } from '../lib/url'
import type { Patrocinadore } from '../payload-types'
import { Logotipo } from './Imagen'
import { EnlaceExterno } from './Piezas'

/** Tamaño del nombre según su largo: los nombres nunca se recortan, se achican. */
export const tamanoNombre = (nombre: string): 'm' | 'g' | 'xg' =>
  nombre.length > 70 ? 'xg' : nombre.length > 32 ? 'g' : 'm'

/** Un patrocinador en la página de patrocinadores. El tamaño depende del rango del nivel. */
export function TarjetaPatrocinador({
  idioma,
  patrocinador: p,
  rango,
}: {
  idioma: Idioma
  patrocinador: Patrocinadore
  rango: number
}) {
  const t = textos(idioma).patrocinadores
  const logo = esMedia(p.logo) && p.logo.url ? p.logo : null
  const enlaces = [
    { etiqueta: t.sitioWeb, url: enlaceSeguro(p.sitioWeb) },
    { etiqueta: t.facebook, url: enlaceSeguro(p.facebook) },
    { etiqueta: t.instagram, url: enlaceSeguro(p.instagram) },
  ].filter((e): e is { etiqueta: string; url: string } => Boolean(e.url))
  const clase = rango === 0 ? 'oro' : rango === 1 ? 'plata' : 'bronce'
  return (
    <li className={`patro patro--${clase}`}>
      <div className={`patro__marca${logo ? '' : ' patro__marca--texto'}`}>
        {logo ? (
          <Logotipo media={logo} sizes="(min-width: 60rem) 28rem, 90vw" />
        ) : (
          <h3 className={`patro__nombre-grande patro__nombre-grande--${tamanoNombre(p.nombre)}`}>{p.nombre}</h3>
        )}
      </div>
      <div className="patro__texto">
        {logo ? <h3 className="patro__nombre">{p.nombre}</h3> : null}
        {p.descripcion ? <p className="patro__descripcion">{p.descripcion}</p> : null}
        {enlaces.length > 0 || p.telefono ? (
          <ul className="patro__enlaces">
            {enlaces.map((e) => (
              <li key={e.etiqueta}>
                <EnlaceExterno href={e.url} idioma={idioma}>
                  {e.etiqueta}
                </EnlaceExterno>
              </li>
            ))}
            {p.telefono && telefonoParaEnlace(p.telefono).length >= 6 ? (
              <li>
                <a href={`tel:${telefonoParaEnlace(p.telefono)}`}>
                  {t.telefono}: {p.telefono}
                </a>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </li>
  )
}
