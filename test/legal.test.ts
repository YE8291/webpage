// Páginas legales (con texto y vacías, en ambos idiomas), mapa del sitio y beacon de métricas.

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'

import type { Payload } from 'payload'
import { createElement } from 'react'

import { cerrar, iniciar } from './entorno'

let payload: Payload
let pagina: typeof import('../src/components/PaginaLegal')
let html: (nodo: unknown) => string
const paginas = ['terminos', 'terceros', 'cookies'] as const
const idiomas = ['es', 'en'] as const
const titulos = {
  en: { cookies: 'Cookies', terceros: 'Third-party services', terminos: 'Terms of use' },
  es: { cookies: 'Cookies', terceros: 'Servicios de terceros', terminos: 'Términos de uso' },
}

const pintar = async (p: (typeof paginas)[number], lang: string) =>
  html(await pagina.PaginaLegal({ pagina: p, params: Promise.resolve({ lang }) }))

before(async () => {
  payload = await iniciar()
  // El código de las páginas usa JSX sin importar React (lo hace Next al compilar).
  ;(globalThis as { React?: unknown }).React = await import('react')
  pagina = await import('../src/components/PaginaLegal')
  const { renderToStaticMarkup } = await import('react-dom/server')
  html = renderToStaticMarkup as never
})

after(async () => {
  for (const locale of idiomas) {
    await payload.updateGlobal({ data: { cookies: null, serviciosTerceros: null, terminosUso: null }, locale, slug: 'configuracion' } as never)
  }
  await cerrar(payload)
})

describe('páginas legales', () => {
  it('vacías: responden algo razonable en los dos idiomas', async () => {
    for (const lang of idiomas) {
      for (const p of paginas) {
        const salida = await pintar(p, lang)
        assert.ok(salida.includes(`<h1>${titulos[lang][p]}</h1>`), `${lang}/${p}`)
        assert.match(salida, lang === 'es' ? /todavía no ha publicado/ : /has not published/)
      }
    }
  })

  it('con los textos iniciales: contenido y enlaces a las políticas', async () => {
    const { textosLegales } = await import('../src/seed/legal')
    for (const locale of idiomas) {
      await payload.updateGlobal({
        data: { ...textosLegales[locale], nombreEquipo: 'Equipo', numeroEquipo: 8291 } as never,
        locale,
        slug: 'configuracion',
      })
    }
    for (const lang of idiomas) {
      for (const p of paginas) assert.doesNotMatch(await pintar(p, lang), /class="vacio"/)
      assert.match(await pintar('terminos', lang), /first@bateil\.edu\.mx/)
      const terceros = await pintar('terceros', lang)
      for (const enlace of ['https://policies.google.com/privacy', 'https://www.cloudflare.com/privacypolicy/']) {
        assert.ok(terceros.includes(`href="${enlace}"`), enlace)
      }
      assert.match(terceros, /youtube-nocookie\.com/)
      assert.match(await pintar('cookies', lang), /payload-dispositivo/)
    }
    assert.match(await pintar('terminos', 'es'), /Marcas de FIRST/)
    assert.match(await pintar('terminos', 'en'), /FIRST trademarks/)
  })

  it('están en el mapa del sitio y en el pie', async () => {
    const { rutasPublicas } = await import('../src/lib/seo')
    const rutas = (await rutasPublicas(payload)).map((r) => r.ruta)
    for (const p of paginas) assert.ok(rutas.includes(`/${p}`), p)
    const pie = readFileSync('src/components/Pie.tsx', 'utf8')
    assert.match(pie, /'terminos', 'terceros', 'cookies'/)
  })

  it('el aviso de privacidad actualizado menciona el registro, los 180 días y las métricas', async () => {
    const { avisoPrivacidadActualEn, avisoPrivacidadActualEs } = await import('../src/seed/legal')
    for (const texto of [JSON.stringify(avisoPrivacidadActualEs), JSON.stringify(avisoPrivacidadActualEn)]) {
      for (const dato of ['180', 'Cloudflare Web Analytics', 'IP', 'first@bateil.edu.mx']) assert.ok(texto.includes(dato), dato)
    }
  })
})

describe('métricas', () => {
  it('el beacon sale solo con token', async () => {
    const { Analitica } = await import('../src/components/Analitica')
    assert.equal(html(createElement(Analitica, { token: null })), '')
    const salida = html(createElement(Analitica, { token: 'abc123def456abc123def456' }))
    assert.match(salida, /src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"/)
    assert.match(salida, /data-cf-beacon="\{&quot;token&quot;:&quot;abc123def456abc123def456&quot;\}"/)
  })

  it('solo lo incluye el diseño de las páginas públicas, fuera de la vista previa', () => {
    const archivos = (readdirSync('src', { recursive: true }) as string[]).filter((f) => f.endsWith('.tsx'))
    const usan = archivos.filter((f) => readFileSync(path.join('src', f), 'utf8').includes('<Analitica'))
    assert.deepEqual(usan, ['app/(frontend)/[lang]/layout.tsx'])
    assert.match(readFileSync(path.join('src', usan[0]!), 'utf8'), /draftMode\(\)\)\.isEnabled \? null : <Analitica/)
  })
})
