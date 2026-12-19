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
