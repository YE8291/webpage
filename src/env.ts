import path from 'path'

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

export const env = {
  databaseURL: required('DATABASE_URL'),
  mediaDir: parseMediaDir(),
  payloadSecret: required('PAYLOAD_SECRET'),
  serverURL: parseServerURL(required('NEXT_PUBLIC_SERVER_URL')),
}

export const useSecureCookies = env.serverURL.startsWith('https://')
