import Link from 'next/link'

import { textos, type Idioma } from '../i18n/diccionario'
import { esMedia, obtenerConfiguracion, obtenerHerramientas } from '../lib/datos'
import { esExterna, ruta } from '../lib/url'
import { fuenteLogo } from './Imagen'
import { Bumper } from './Bumper'
import { Navegacion } from './Navegacion'

export async function Cabecera({ idioma }: { idioma: Idioma }) {
  const t = textos(idioma)
  const [configuracion, herramientas] = await Promise.all([
    obtenerConfiguracion(idioma),
    obtenerHerramientas(idioma),
  ])
  const nombre = configuracion?.nombreEquipo ?? 'Golden Yellow Experience'
  const numero = configuracion?.numeroEquipo ?? 8291
  const logo = esMedia(configuracion?.logo) && configuracion.logo.url ? configuracion.logo : null
  const fuente = logo ? fuenteLogo(logo) : null

  const items = [
    { etiqueta: t.nav.areas, href: ruta(idioma, 'areas') },
    { etiqueta: t.nav.actividades, href: ruta(idioma, 'actividades') },
    { etiqueta: t.nav.patrocinadores, href: ruta(idioma, 'patrocinadores') },
    { etiqueta: t.nav.robots, href: ruta(idioma, 'robots') },
  ]

  return (
    <header className="cabecera">
      <div className="contenedor cabecera__fila">
        <Link className="marca" href={ruta(idioma)} prefetch={false}>
          {logo && fuente ? (
            <img
              alt={nombre}
              className="marca__logo"
              height={fuente?.alto}
              src={fuente?.src}
              width={fuente?.ancho}
            />
          ) : (
            <>
              <Bumper etiqueta={`${nombre}, ${numero}`} numero={numero} tamano="pequeno" />
              <span className="marca__nombre">{nombre.replace(String(numero), '').trim() || nombre}</span>
            </>
          )}
        </Link>
        <Navegacion
          etiquetas={{
            cambiarIdioma: t.idioma.cambiar,
            espanol: t.idioma.es,
            herramientas: t.nav.herramientas,
            ingles: t.idioma.en,
            menu: t.nav.menu,
            otraPestana: t.comun.abreEnOtraPestana,
            principal: t.nav.principal,
            todasHerramientas: t.nav.todasHerramientas,
          }}
          herramientas={
            herramientas
              ? herramientas.map((h) => ({
                  externa: Boolean(h.url && esExterna(h.url)),
                  href: h.url && esExterna(h.url) ? h.url : `${ruta(idioma, 'herramientas')}#herramienta-${h.id}`,
                  nombre: h.nombre,
                }))
              : null
          }
          hrefHerramientas={ruta(idioma, 'herramientas')}
          idioma={idioma}
          items={items}
        />
      </div>
    </header>
  )
}
