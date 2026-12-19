import type { PayloadRequest } from 'payload'

/**
 * Para campos traducibles y obligatorios: se exige el texto en español (el idioma por defecto).
 * En inglés puede quedar vacío, y entonces se muestra el texto en español. Sin esto, Payload
 * pediría la traducción completa de todos los campos obligatorios para guardar una sola en inglés.
 */
export const obligatorioEnEspanol = (
  valor: unknown,
  { req }: { req?: Partial<PayloadRequest> } = {},
): true | string => {
  const idioma = req?.locale
  if (idioma && idioma !== 'es' && idioma !== 'all') return true
  return typeof valor === 'string' && valor.trim() !== ''
    ? true
    : 'Este campo es obligatorio (en español). / This field is required (in Spanish).'
}
