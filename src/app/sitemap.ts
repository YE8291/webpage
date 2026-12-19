import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { env } from '../env'
import { construirSitemap, rutasPublicas } from '../lib/seo'

// Se genera en cada petición: lo que se publica en el panel aparece de inmediato.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Con el sitio de prueba (sin ALLOW_INDEXING=true) el mapa va vacío.
  if (!env.indexacionPermitida) return []
  const payload = await getPayload({ config })
  return construirSitemap(await rutasPublicas(payload), env.serverURL)
}
