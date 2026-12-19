import { serializarJsonLd } from '../lib/jsonld'

/** Datos estructurados de la página. El JSON se serializa con "<" escapado (ver src/lib/jsonld.ts). */
export function JsonLd({ datos }: { datos: unknown }) {
  if (!datos) return null
  return <script dangerouslySetInnerHTML={{ __html: serializarJsonLd(datos) }} type="application/ld+json" />
}
