import type { ServerProps } from 'payload'

import { env } from '../../env'
import { destinoSeguro, mensajesGoogle, type CodigoGoogle } from '../../lib/accesoGoogleComun'

/** Bajo el formulario de inicio de sesión. Solo aparece si Google está configurado. */
export function EntrarConGoogle({ i18n, searchParams }: ServerProps) {
  if (!env.google) return null
  const en = i18n?.language === 'en'
  const codigo = searchParams?.google
  const mensaje =
    typeof codigo === 'string' && Object.hasOwn(mensajesGoogle, codigo) ? mensajesGoogle[codigo as CodigoGoogle] : null
  const destino = destinoSeguro(typeof searchParams?.redirect === 'string' ? searchParams.redirect : null)
  const href = destino === '/admin' ? '/auth/google' : `/auth/google?redirect=${encodeURIComponent(destino)}`
  return (
    <div className="acceso-google">
      {mensaje ? (
        <p className="acceso-google__error" role="alert">
          {en ? mensaje.en : mensaje.es}
        </p>
      ) : null}
      {/* <a> y no Link: es una ruta que responde con una redirección fuera del sitio. */}
      <a className="btn btn--style-secondary btn--size-large acceso-google__boton" href={href}>
        {en ? 'Sign in with Google' : 'Entrar con Google'}
      </a>
    </div>
  )
}
