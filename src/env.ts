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

export const env = {
  databaseURL: required('DATABASE_URL'),
  payloadSecret: required('PAYLOAD_SECRET'),
  serverURL: parseServerURL(required('NEXT_PUBLIC_SERVER_URL')),
}

export const useSecureCookies = env.serverURL.startsWith('https://')
