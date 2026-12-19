import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Server Actions (los formularios) comparan la cabecera Origin con Host (o X-Forwarded-Host).
// Si un proxy cambia el Host sin enviar X-Forwarded-Host, hay que listar aquí el Host público
// (sin esquema) en ALLOWED_ORIGINS, separado por comas. El host de NEXT_PUBLIC_SERVER_URL se
// agrega solo.
function origenesAcciones(): string[] {
  const lista = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((v) => v.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, ''))
    .filter(Boolean)
  try {
    const url = process.env.NEXT_PUBLIC_SERVER_URL
    if (url) lista.push(new URL(url).host)
  } catch {
    // Una URL inválida la reporta src/env.ts con un mensaje claro.
  }
  return [...new Set(lista)]
}

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { allowedOrigins: origenesAcciones() },
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
