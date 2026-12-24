// Correo saliente (SMTP). Es opcional: sin SMTP_HOST el sitio funciona igual y no envía nada. Un
// valor mal escrito tampoco detiene el sitio: se desactiva el correo y se avisa al arrancar.
export type ConfigSMTP = {
  clave: string
  correo: string
  host: string
  nombre: string
  puerto: number
  seguro: boolean
  usuario: string
}

export const nombreRemitente = 'Golden Yellow Experience 8291'
const formatoCorreo = /^[^\s@<>,;"]+@[^\s@<>,;"]+$/

export function leerSMTP(origen: Record<string, string | undefined>): {
  config: ConfigSMTP | null
  problema: string | null
} {
  const v = (n: string) => origen[n]?.trim() ?? ''
  const sin = (problema: string) => ({ config: null, problema })
  const host = v('SMTP_HOST')
  if (!host) return sin('falta SMTP_HOST')

  const seguroTexto = v('SMTP_SECURE').toLowerCase()
  if (!['', 'true', 'false'].includes(seguroTexto)) return sin('SMTP_SECURE debe ser true o false')
  const puerto = Number(v('SMTP_PORT') || (seguroTexto === 'true' ? 465 : 587))
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) return sin('SMTP_PORT no es un puerto válido')

  const usuario = v('SMTP_USER')
  const clave = origen.SMTP_PASS ?? ''
  if (Boolean(usuario) !== Boolean(clave)) return sin('SMTP_USER y SMTP_PASS van juntos')

  // "Nombre visible <correo@dominio>" o solo el correo. Sin SMTP_FROM se usa SMTP_USER.
  const remitente = v('SMTP_FROM') || usuario
  const partes = /^(.*)<([^<>]*)>$/.exec(remitente)
  const correo = (partes ? partes[2]! : remitente).trim()
  if (!formatoCorreo.test(correo)) return sin('SMTP_FROM no contiene un correo válido')
  const nombre = (partes?.[1] ?? '').replace(/["<>,;\r\n]/g, '').trim() || nombreRemitente

  const seguro = seguroTexto ? seguroTexto === 'true' : puerto === 465
  return { config: { clave, correo, host, nombre, puerto, seguro, usuario }, problema: null }
}
