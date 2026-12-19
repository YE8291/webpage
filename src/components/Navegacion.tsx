'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

export type ItemMenu = { etiqueta: string; href: string }

export type HerramientaMenu = { href: string; externa: boolean; nombre: string }

type Props = {
  herramientas: HerramientaMenu[] | null
  idioma: 'es' | 'en'
  items: ItemMenu[]
  etiquetas: {
    cambiarIdioma: string
    espanol: string
    ingles: string
    menu: string
    principal: string
    otraPestana: string
    herramientas: string
    todasHerramientas: string
  }
  hrefHerramientas: string
}

function cambiarRutaDeIdioma(ruta: string, destino: 'es' | 'en'): string {
  const resto = ruta.replace(/^\/(es|en)(?=\/|$)/, '')
  return `/${destino}${resto}`
}

/**
 * Menú principal: botón de menú en pantallas chicas, menú desplegable de herramientas (cuando la
 * sección está activa) y cambio de idioma que conserva la página actual.
 * Teclado: Escape cierra y devuelve el foco al botón; aria-expanded siempre refleja el estado.
 */
export function Navegacion({ etiquetas, herramientas, hrefHerramientas, idioma, items }: Props) {
  const ruta = usePathname() ?? `/${idioma}`
  const [abierto, setAbierto] = useState(false)
  const [desplegable, setDesplegable] = useState(false)
  const botonMenu = useRef<HTMLButtonElement>(null)
  const botonDesplegable = useRef<HTMLButtonElement>(null)
  const contenedorDesplegable = useRef<HTMLLIElement>(null)
  const idMenu = useId()
  const idLista = useId()

  // Al cambiar de página se cierra todo.
  useEffect(() => {
    setAbierto(false)
    setDesplegable(false)
  }, [ruta])

  // Clic fuera del desplegable.
  useEffect(() => {
    if (!desplegable) return
    const alHacerClic = (e: MouseEvent) => {
      if (!contenedorDesplegable.current?.contains(e.target as Node)) setDesplegable(false)
    }
    document.addEventListener('mousedown', alHacerClic)
    return () => document.removeEventListener('mousedown', alHacerClic)
  }, [desplegable])

  const alPresionarTecla = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (desplegable) {
        setDesplegable(false)
        botonDesplegable.current?.focus()
        e.stopPropagation()
      } else if (abierto) {
        setAbierto(false)
        botonMenu.current?.focus()
      }
    },
    [abierto, desplegable],
  )

  const enfocarElemento = (indice: number) => {
    const enlaces = contenedorDesplegable.current?.querySelectorAll<HTMLAnchorElement>('ul a')
    if (!enlaces?.length) return
    enlaces[(indice + enlaces.length) % enlaces.length]?.focus()
  }

  const alTeclaEnBoton = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setDesplegable(true)
      setTimeout(() => enfocarElemento(0), 0)
    }
  }

  const alTeclaEnLista = (e: React.KeyboardEvent) => {
    const enlaces = Array.from(
      contenedorDesplegable.current?.querySelectorAll<HTMLAnchorElement>('ul a') ?? [],
    )
    const actual = enlaces.indexOf(document.activeElement as HTMLAnchorElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      enfocarElemento(actual + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      enfocarElemento(actual - 1)
    }
  }

  const alSalirDelDesplegable = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDesplegable(false)
  }

  const esActual = (href: string) => ruta === href || ruta.startsWith(`${href}/`)

  const guardarIdioma = (valor: 'es' | 'en') => {
    document.cookie = `idioma=${valor}; path=/; max-age=31536000; SameSite=Lax`
  }

  return (
    <div className="navegacion" onKeyDown={alPresionarTecla}>
      <button
        aria-controls={idMenu}
        aria-expanded={abierto}
        className="menu-boton"
        onClick={() => setAbierto((v) => !v)}
        ref={botonMenu}
        type="button"
      >
        <span aria-hidden="true" className="menu-boton__rayas" />
        <span>{etiquetas.menu}</span>
      </button>

      <nav aria-label={etiquetas.principal} className="menu" data-abierto={abierto} id={idMenu}>
        <ul className="menu__lista">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                aria-current={esActual(item.href) ? 'page' : undefined}
                className="menu__enlace"
                href={item.href}
                prefetch={false}
              >
                {item.etiqueta}
              </Link>
            </li>
          ))}

          {herramientas ? (
            herramientas.length > 0 ? (
              <li
                className="menu__desplegable"
                onBlur={alSalirDelDesplegable}
                ref={contenedorDesplegable}
              >
                <button
                  aria-controls={idLista}
                  aria-expanded={desplegable}
                  className="menu__enlace menu__boton"
                  onClick={() => setDesplegable((v) => !v)}
                  onKeyDown={alTeclaEnBoton}
                  ref={botonDesplegable}
                  type="button"
                >
                  {etiquetas.herramientas}
                  <span aria-hidden="true" className="menu__flecha" />
                </button>
                <ul
                  className="menu__submenu"
                  hidden={!desplegable}
                  id={idLista}
                  onKeyDown={alTeclaEnLista}
                >
                  {herramientas.map((h) => (
                    <li key={`${h.nombre}-${h.href}`}>
                      {h.externa ? (
                        <a href={h.href} rel="noopener noreferrer" target="_blank">
                          {h.nombre}
                          <span className="sr-only"> {etiquetas.otraPestana}</span>
                        </a>
                      ) : (
                        <Link href={h.href} prefetch={false}>
                          {h.nombre}
                        </Link>
                      )}
                    </li>
                  ))}
                  <li className="menu__submenu-todas">
                    <Link href={hrefHerramientas} prefetch={false}>
                      {etiquetas.todasHerramientas}
                    </Link>
                  </li>
                </ul>
              </li>
            ) : (
              <li>
                <Link
                  aria-current={esActual(hrefHerramientas) ? 'page' : undefined}
                  className="menu__enlace"
                  href={hrefHerramientas}
                  prefetch={false}
                >
                  {etiquetas.herramientas}
                </Link>
              </li>
            )
          ) : null}

          <li className="menu__idioma">
            <ul aria-label={etiquetas.cambiarIdioma} className="selector-idioma">
              {(['es', 'en'] as const).map((codigo) => {
                const actual = codigo === idioma
                const nombre = codigo === 'es' ? etiquetas.espanol : etiquetas.ingles
                return (
                  <li key={codigo}>
                    {actual ? (
                      <span aria-current="true" className="selector-idioma__actual" lang={codigo}>
                        <span aria-hidden="true">{codigo.toUpperCase()}</span>
                        <span className="sr-only">{nombre}</span>
                      </span>
                    ) : (
                      <a
                        className="selector-idioma__enlace"
                        href={cambiarRutaDeIdioma(ruta, codigo)}
                        hrefLang={codigo}
                        lang={codigo}
                        onClick={() => guardarIdioma(codigo)}
                      >
                        <span aria-hidden="true">{codigo.toUpperCase()}</span>
                        <span className="sr-only">{nombre}</span>
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        </ul>
      </nav>
    </div>
  )
}
