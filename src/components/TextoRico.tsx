import { RichText, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import { esExterna } from '../lib/url'

const enlaces = LinkJSXConverter({ internalDocToHref: () => '#' })

// Los enlaces del texto solo pueden ser http(s) (el panel lo valida). Los externos siempre llevan
// rel="noopener noreferrer"; si se abren en otra pestaña, target="_blank".
const convertidores: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...enlaces,
  link: ({ node, nodesToJSX }) => {
    const url = String(node.fields?.url ?? '')
    const externo = esExterna(url)
    const nuevaPestana = Boolean(node.fields?.newTab)
    if (!externo && !url.startsWith('/')) return <>{nodesToJSX({ nodes: node.children })}</>
    return (
      <a
        href={url}
        rel={externo ? 'noopener noreferrer' : undefined}
        target={nuevaPestana ? '_blank' : undefined}
      >
        {nodesToJSX({ nodes: node.children })}
      </a>
    )
  },
})

type Datos = { root: { type: string; children: unknown[] } } | null | undefined

/** Texto con formato del panel. No dibuja nada si está vacío. */
export function TextoRico({ datos, className }: { className?: string; datos: Datos }) {
  if (!datos?.root?.children?.length) return null
  const vacio =
    datos.root.children.length === 1 &&
    (datos.root.children[0] as { children?: unknown[] }).children?.length === 0
  if (vacio) return null
  return (
    <div className={`prosa${className ? ` ${className}` : ''}`}>
      <RichText converters={convertidores} data={datos as unknown as DefaultTypedEditorState} disableContainer />
    </div>
  )
}

export const tieneTextoRico = (datos: Datos): boolean => {
  if (!datos?.root?.children?.length) return false
  return !(
    datos.root.children.length === 1 &&
    (datos.root.children[0] as { children?: unknown[] }).children?.length === 0
  )
}
