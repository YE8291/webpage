import path from 'path'

import { cabecerasIPValidas, type CabeceraIP } from './lib/cabecerasIP'
import { leerGoogle } from './lib/googleConfig'
import { leerSMTP } from './lib/smtp'

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Copia .env.example a .env y completa los valores.`,
    )
  }
  return value
}

function parseServerURL(value: string): string {
  try {
    return new URL(value).origin
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SERVER_URL no es una URL válida (valor recibido: "${value}"). Ejemplo: http://localhost:3000`,
    )
  }
}

// Carpeta donde se guardan las imágenes subidas. Por defecto ./media (relativa a donde se ejecuta el servidor).
function parseMediaDir(): string {
  return path.resolve(process.env.MEDIA_DIR?.trim() || './media')
}

// Cabecera que trae la IP real del visitante, solo si hay un proxy de confianza delante del sitio
// (por ejemplo Cloudflare Tunnel). Sin proxy de confianza cualquiera puede inventar estas cabeceras,
// así que por defecto no se usa ninguna. Valores: vacío, "cf-connecting-ip" o "x-forwarded-for".

function parseCabeceraIP(): CabeceraIP | null {
  const v = process.env.TRUSTED_PROXY_HEADER?.trim().toLowerCase()
  if (!v) return null
  if ((cabecerasIPValidas as readonly string[]).includes(v)) return v as CabeceraIP
  throw new Error(
    `TRUSTED_PROXY_HEADER no es válida (valor recibido: "${v}"). Usa "cf-connecting-ip", "x-forwarded-for" o déjala vacía.`,
  )
}

// Token de Cloudflare Web Analytics. Vacío: las páginas no cargan ninguna medición.
function parseTokenAnalitica(): string | null {
  const v = process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim()
  if (!v) return null
  if (/^[A-Za-z0-9_-]{16,128}$/.test(v)) return v
  console.warn('CLOUDFLARE_WEB_ANALYTICS_TOKEN no parece un token válido: se ignora.')
  return null
}

const serverURL = parseServerURL(required('NEXT_PUBLIC_SERVER_URL'))

export const env = {
  analiticaToken: parseTokenAnalitica(),
  /** null = inicio de sesión con Google apagado. Lanza si el proveedor de pruebas está mal usado. */
  google: leerGoogle(process.env, serverURL),
  // Mientras el sitio sea de prueba los buscadores no deben indexarlo: solo ALLOW_INDEXING=true lo permite.
  indexacionPermitida: process.env.ALLOW_INDEXING?.trim().toLowerCase() === 'true',
  proxyConfiable: parseCabeceraIP(),
  databaseURL: required('DATABASE_URL'),
  mediaDir: parseMediaDir(),
  payloadSecret: required('PAYLOAD_SECRET'),
  serverURL,
  smtp: leerSMTP(process.env),
}

export const useSecureCookies = env.serverURL.startsWith('https://')
