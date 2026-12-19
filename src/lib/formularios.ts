// Validación de los formularios públicos (Únete y Patrocínanos). Funciones puras: se usan en el
// servidor (acción del formulario) y en las pruebas. Nunca se confía en lo que manda el navegador.

/** Nombre del campo trampa: está oculto para las personas, así que solo un programa lo llena. */
export const campoTrampa = 'contacto_alterno'

export type TipoFormulario = 'unete' | 'patrocinio'

export const tiposFormulario: readonly TipoFormulario[] = ['unete', 'patrocinio']

/** Longitudes máximas (en caracteres). El navegador las recibe como maxlength, pero se vuelven a exigir. */
export const limites = {
  correo: 254,
  mensaje: 2000,
  mensajeMinimo: 10,
  nombre: 100,
  organizacion: 150,
} as const

export type CampoFormulario = 'nombre' | 'correo' | 'organizacion' | 'interes' | 'mensaje' | 'privacidad'

export type CodigoError = 'obligatorio' | 'largo' | 'corto' | 'correo' | 'opcion' | 'privacidad'

export type Errores = Partial<Record<CampoFormulario, CodigoError>>

export type OpcionInteres = {
  /** Texto que se guarda en el mensaje (en español, tal como lo ve el equipo). */
  guardado: string
  /** Valor del <option>: el id del área o del nivel. */
  valor: string
}

export type DatosValidados = {
  correo: string
  /** Área o nivel elegido (nombre en español) o null si no eligió. */
  interes: string | null
  mensaje: string
  /** Nombre de la persona (Únete) o de la persona de contacto (Patrocínanos). */
  nombre: string
  organizacion: string | null
}

export type Valores = Record<'nombre' | 'correo' | 'organizacion' | 'interes' | 'mensaje', string> & {
  privacidad: boolean
}

export type Resultado =
  | { datos: DatosValidados; ok: true; valores: Valores }
  | { errores: Errores; ok: false; valores: Valores }

/**
 * Quita caracteres de control (que no sean salto de línea), normaliza a NFC y recorta.
 * En texto de una línea además colapsa los espacios y saltos.
 */
export function limpiarTexto(valor: unknown, multilinea = false): string {
  if (typeof valor !== 'string') return ''
  // eslint-disable-next-line no-control-regex
  let t = valor.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/g, '')
  if (multilinea) {
    t = t.replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n')
  } else {
    t = t.replace(/\s+/g, ' ')
  }
  return t.trim()
}

// Misma forma que valida Payload para los campos de correo (así un correo aceptado aquí nunca
// falla al guardar), con el largo máximo de un correo (254, y 64 antes de la @).
const patronCorreo =
  /^(?!.*\.\.)[\w.%+-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i

export function correoValido(correo: string): boolean {
  if (correo.length > limites.correo) return false
  const arroba = correo.indexOf('@')
  if (arroba < 1 || arroba > 64) return false
  return patronCorreo.test(correo)
}

const texto = (entrada: Record<string, unknown>, campo: string, multilinea = false) =>
  limpiarTexto(entrada[campo], multilinea)

/**
 * Valida los datos recibidos de un formulario.
 * @param opciones Opciones válidas para el área (Únete) o el nivel (Patrocínanos). Un valor vacío
 *   siempre es válido ("Aún no lo sé" / sin preferencia).
 */
export function validarFormulario(
  tipo: TipoFormulario,
  entrada: Record<string, unknown>,
  opciones: readonly OpcionInteres[],
): Resultado {
  const valores: Valores = {
    correo: texto(entrada, 'correo'),
    interes: texto(entrada, 'interes'),
    mensaje: texto(entrada, 'mensaje', true),
    nombre: texto(entrada, 'nombre'),
    organizacion: tipo === 'patrocinio' ? texto(entrada, 'organizacion') : '',
    privacidad: entrada.privacidad === 'on' || entrada.privacidad === 'true',
  }
  const errores: Errores = {}

  if (!valores.nombre) errores.nombre = 'obligatorio'
  else if (valores.nombre.length > limites.nombre) errores.nombre = 'largo'

  if (tipo === 'patrocinio') {
    if (!valores.organizacion) errores.organizacion = 'obligatorio'
    else if ((valores.organizacion ?? '').length > limites.organizacion) errores.organizacion = 'largo'
  }

  if (!valores.correo) errores.correo = 'obligatorio'
  else if (valores.correo.length > limites.correo) errores.correo = 'largo'
  else if (!correoValido(valores.correo)) errores.correo = 'correo'

  let interes: string | null = null
  if (valores.interes) {
    const opcion = opciones.find((o) => o.valor === valores.interes)
    if (!opcion) errores.interes = 'opcion'
    else interes = opcion.guardado
  }

  if (!valores.mensaje) errores.mensaje = 'obligatorio'
  else if (valores.mensaje.length > limites.mensaje) errores.mensaje = 'largo'
  else if (valores.mensaje.length < limites.mensajeMinimo) errores.mensaje = 'corto'

  if (!valores.privacidad) errores.privacidad = 'privacidad'

  if (Object.keys(errores).length > 0) return { errores, ok: false, valores }
  return {
    datos: {
      correo: valores.correo,
      interes,
      mensaje: valores.mensaje,
      nombre: valores.nombre,
      organizacion: tipo === 'patrocinio' ? valores.organizacion : null,
    },
    ok: true,
    valores,
  }
}
