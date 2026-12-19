import type { FieldHook, TextField } from 'payload'
import { ValidationError } from 'payload'

import { t } from './etiquetas'

const mensajeURL = 'Escribe una dirección web que empiece con http:// o https://. / Enter a web address starting with http:// or https://.'

/** Ruta del propio sitio, como /actividades. Se rechaza //otro-sitio.com. */
export const esRutaInterna = (valor: string): boolean => /^\/(?!\/)[^\s\\]*$/.test(valor)

/** Una URL es válida solo si es absoluta y usa http o https (se rechazan javascript:, data:, etc.). */
export const esURLWeb = (valor: string): boolean => {
  try {
    const { protocol } = new URL(valor)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

const normalizarURL = (valor: unknown): unknown => (typeof valor === 'string' ? valor.trim() : valor)

// Se valida también al guardar borradores (la validación normal de Payload se omite en borradores),
// para que nunca quede una dirección peligrosa guardada en el historial.
const crearValidadorAlGuardar =
  (permitirRutaInterna: boolean): FieldHook =>
  ({ collection, global, path, req, value }) => {
    const valor = normalizarURL(value)
    if (valor === undefined || valor === null || valor === '') return valor
    const valida =
      typeof valor === 'string' && (esURLWeb(valor) || (permitirRutaInterna && esRutaInterna(valor)))
    if (!valida) {
      throw new ValidationError(
        {
          collection: collection?.slug,
          errors: [{ message: mensajeURL, path: path.join('.') }],
          global: global?.slug,
          req,
        },
        req.t,
      )
    }
    return valor
  }

/** Valida una URL dentro de un campo de Payload (también la usan los enlaces del texto enriquecido). */
export const validarURL = (valor: unknown): true | string => {
  if (valor === undefined || valor === null || valor === '') return true
  return typeof valor === 'string' && esURLWeb(valor.trim()) ? true : mensajeURL
}

type Opciones = {
  descripcion?: { en: string; es: string }
  etiqueta: { en: string; es: string }
  name: string
  /** Acepta también rutas del propio sitio, como /actividades (nunca //dominio ni javascript:). */
  permitirRutaInterna?: boolean
  required?: boolean
}

export const campoURL = ({
  descripcion,
  etiqueta,
  name,
  permitirRutaInterna = false,
  required,
}: Opciones): TextField => ({
  name,
  type: 'text',
  admin: {
    description:
      descripcion ??
      t(
        'Dirección completa, por ejemplo https://www.ejemplo.com',
        'Full address, for example https://www.example.com',
      ),
    placeholder: 'https://',
  },
  hooks: { beforeValidate: [crearValidadorAlGuardar(permitirRutaInterna)] },
  label: etiqueta,
  required,
  validate: (valor: string | null | undefined) => {
    if (!valor) return required ? mensajeURL : true
    if (permitirRutaInterna && esRutaInterna(valor.trim())) return true
    return validarURL(valor)
  },
})
