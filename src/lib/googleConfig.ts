// Configuración del inicio de sesión con Google. Sin GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET la
// función está apagada: no hay botón y sus rutas responden 404.
//
// GOOGLE_OIDC_TEST_ISSUER cambia Google por un proveedor falso y es SOLO PARA PRUEBAS: quien lo
// controle puede entrar como cualquier usuario registrado. Por eso el sitio se niega a arrancar si
// está definida en un despliegue que parezca real.

export type ConfigGoogle = {
  authorizationURL: string
  clientId: string
  clientSecret: string
  /** Vacía = cualquier dominio. */
  dominios: string[]
  emisores: string[]
  jwksURL: string
  tokenURL: string
}

export const confirmacionDePrueba = 'solo-pruebas'

type Entorno = Record<string, string | undefined>

function leerEmisorDePrueba(origen: Entorno, serverURL: string): string | null {
  const emisor = origen.GOOGLE_OIDC_TEST_ISSUER?.trim().replace(/\/+$/, '')
  if (!emisor) return null
  const negarse = (motivo: string): never => {
    throw new Error(
      `GOOGLE_OIDC_TEST_ISSUER es solo para pruebas y ${motivo}. Quita la variable para arrancar.`,
    )
  }
  if (serverURL.startsWith('https://')) negarse('NEXT_PUBLIC_SERVER_URL es https')
  if (
    origen.NODE_ENV === 'production' &&
    origen.GOOGLE_OIDC_TEST_CONFIRM?.trim() !== confirmacionDePrueba
  ) {
    negarse(`NODE_ENV es production sin GOOGLE_OIDC_TEST_CONFIRM=${confirmacionDePrueba}`)
  }
  let host = ''
  try {
    host = new URL(emisor).hostname
  } catch {
    negarse('no es una URL válida')
  }
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(host)) negarse('solo puede apuntar a este mismo equipo')
  return emisor
}

export function leerGoogle(origen: Entorno, serverURL: string): ConfigGoogle | null {
  const emisor = leerEmisorDePrueba(origen, serverURL)
  const clientId = origen.GOOGLE_CLIENT_ID?.trim() ?? ''
  const clientSecret = origen.GOOGLE_CLIENT_SECRET?.trim() ?? ''
  if (!clientId || !clientSecret) {
    if (clientId || clientSecret) {
      console.warn('Inicio de sesión con Google desactivado: GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET van juntos.')
    }
    return null
  }
  const dominios = (origen.GOOGLE_ALLOWED_DOMAINS ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean)
  return {
    authorizationURL: emisor ? `${emisor}/authorize` : 'https://accounts.google.com/o/oauth2/v2/auth',
    clientId,
    clientSecret,
    dominios,
    emisores: emisor ? [emisor] : ['https://accounts.google.com', 'accounts.google.com'],
    jwksURL: emisor ? `${emisor}/jwks` : 'https://www.googleapis.com/oauth2/v3/certs',
    tokenURL: emisor ? `${emisor}/token` : 'https://oauth2.googleapis.com/token',
  }
}
