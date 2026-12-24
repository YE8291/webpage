// Construye el estado serializado del editor de texto enriquecido (Lexical) para el contenido de ejemplo.

const nodoTexto = (text: string) => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

const bloque = (type: string, texto: string, extra: Record<string, unknown> = {}) => ({
  type,
  children: [nodoTexto(texto)],
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})

export function textoEnriquecido(contenido: { parrafos?: string[]; subtitulo?: string }) {
  const hijos: unknown[] = []
  if (contenido.subtitulo) hijos.push(bloque('heading', contenido.subtitulo, { tag: 'h2' }))
  for (const parrafo of contenido.parrafos ?? []) {
    hijos.push(bloque('paragraph', parrafo, { textFormat: 0, textStyle: '' }))
  }
  return {
    root: { type: 'root', children: hijos, direction: 'ltr', format: '', indent: 0, version: 1 },
  }
}

// ---- Documentos largos (textos legales) ---------------------------------------------------------

export type BloqueTexto = { h2: string } | { h3: string } | { lista: string[] } | string

const contenedor = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})

/** Texto con enlaces escritos como [nombre](https://...). */
function enLinea(texto: string, siguienteId: () => string): unknown[] {
  return texto
    .split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\))/)
    .filter(Boolean)
    .map((parte) => {
      const enlace = /^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/.exec(parte)
      if (!enlace) return nodoTexto(parte)
      return contenedor('link', [nodoTexto(enlace[1]!)], {
        fields: { linkType: 'custom', newTab: true, url: enlace[2] },
        id: siguienteId(),
        version: 3,
      })
    })
}

export function documentoEnriquecido(bloques: BloqueTexto[]) {
  let n = 0
  const siguienteId = () => (n += 1).toString(16).padStart(24, '0')
  const hijos = bloques.map((b) => {
    if (typeof b === 'string') return contenedor('paragraph', enLinea(b, siguienteId), { textFormat: 0, textStyle: '' })
    if ('lista' in b) {
      return contenedor(
        'list',
        b.lista.map((item, i) => contenedor('listitem', enLinea(item, siguienteId), { value: i + 1 })),
        { listType: 'bullet', start: 1, tag: 'ul' },
      )
    }
    const [tag, texto] = 'h2' in b ? (['h2', b.h2] as const) : (['h3', b.h3] as const)
    return contenedor('heading', [nodoTexto(texto)], { tag })
  })
  return { root: { type: 'root', children: hijos, direction: 'ltr', format: '', indent: 0, version: 1 } }
}
