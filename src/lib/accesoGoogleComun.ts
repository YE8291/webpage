// Lo que comparten las rutas de Google y la pantalla de inicio de sesión. Sin dependencias.

export type CodigoGoogle = 'cancelado' | 'denegado' | 'error' | 'limite'

// Genéricos a propósito: no revelan si un correo está registrado ni por qué se rechazó.
export const mensajesGoogle: Record<CodigoGoogle, { en: string; es: string }> = {
  cancelado: { en: 'Google sign-in was cancelled.', es: 'Se canceló el inicio de sesión con Google.' },
  denegado: {
    en: 'This Google account does not have access to the panel. Ask an administrator to register you.',
    es: 'Esta cuenta de Google no tiene acceso al panel. Pide a un administrador que te registre.',
  },
  error: {
    en: 'We could not sign you in with Google. Please try again.',
    es: 'No pudimos iniciar sesión con Google. Inténtalo de nuevo.',
  },
  limite: {
    en: 'Too many attempts. Wait a few minutes and try again.',
    es: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  },
}

/** Solo rutas relativas dentro de /admin. Cualquier otra cosa lleva al inicio del panel. */
export function destinoSeguro(valor: string | null | undefined): string {
  const porDefecto = '/admin'
  if (!valor || valor.length > 500 || !/^\/admin(?:$|[/?#])/.test(valor)) return porDefecto
  // Sin barras invertidas, espacios ni caracteres de control, que algunos navegadores reinterpretan.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0020\u007f\\]/.test(valor)) return porDefecto
  try {
    const u = new URL(valor, 'http://interno.invalid')
    // ".." (también codificado como %2e%2e) no puede sacar la ruta de /admin.
    if (u.origin !== 'http://interno.invalid' || !/^\/admin(?:$|\/)/.test(u.pathname)) return porDefecto
    return `${u.pathname}${u.search}${u.hash}`
  } catch {
    return porDefecto
  }
}
