import '@fontsource-variable/archivo/wdth.css'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { draftMode } from 'next/headers'

import '../tokens.css'
import '../sitio.css'

import { Analitica } from '../../../components/Analitica'
import { BarraVistaPrevia } from '../../../components/BarraVistaPrevia'
import { Cabecera } from '../../../components/Cabecera'
import { Pie } from '../../../components/Pie'
import { env } from '../../../env'
import { esIdioma, textos } from '../../../i18n/diccionario'
import { calcularTema, temaACSS } from '../../../lib/color'
import { esMedia, obtenerConfiguracion } from '../../../lib/datos'

// Siempre se genera en cada petición: los cambios del panel se ven de inmediato.
export const dynamic = 'force-dynamic'

type Props = { children: ReactNode; params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const c = await obtenerConfiguracion(lang)
  const nombre = c?.nombreEquipo ?? 'Golden Yellow Experience 8291'
  const icono = esMedia(c?.favicon) ? c.favicon.url : null
  return {
    applicationName: nombre,
    icons: icono ? { apple: icono, icon: icono } : undefined,
    metadataBase: new URL(env.serverURL),
    robots: env.indexacionPermitida ? undefined : { follow: false, index: false },
    title: { default: nombre, template: `%s | ${nombre}` },
  }
}

export default async function LayoutIdioma({ children, params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  const t = textos(lang)
  const c = await obtenerConfiguracion(lang)
  const tema = calcularTema(c ?? {})

  return (
    <html lang={lang}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: temaACSS(tema) }} />
        <noscript>
          <style>{'.menu-boton{display:none}.menu{display:block!important}.menu__submenu[hidden]{display:block}'}</style>
        </noscript>
      </head>
      <body>
        <a className="saltar" href="#contenido">
          {t.nav.saltar}
        </a>
        <BarraVistaPrevia idioma={lang} />
        <Cabecera idioma={lang} />
        <main id="contenido" tabIndex={-1}>
          {children}
        </main>
        <Pie idioma={lang} />
        {/* Nunca en la vista previa de borradores. */}
        {(await draftMode()).isEnabled ? null : <Analitica token={env.analiticaToken} />}
      </body>
    </html>
  )
}
