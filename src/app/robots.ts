import type { MetadataRoute } from 'next'

import { env } from '../env'
import { construirRobots } from '../lib/seo'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return construirRobots(env.indexacionPermitida, env.serverURL)
}
