'use server'

// Acciones de servidor de los formularios Únete y Patrocínanos. Funcionan con y sin JavaScript.
// Next comprueba solo que Origin y Host coincidan (ver ALLOWED_ORIGINS en .env.example).

import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { env } from '../env'
import { esIdioma, type Idioma } from '../i18n/diccionario'
import { crearLimitadores, crearToken, obtenerIP, type Limitadores } from './antispam'
import { procesarEnvio, type EstadoFormulario } from './envios'
import type { TipoFormulario } from './formularios'

// Un solo juego de limitadores por proceso, aunque el módulo se cargue más de una vez.
const global = globalThis as typeof globalThis & { __limitadoresFormularios?: Limitadores }
const limitadores = (global.__limitadoresFormularios ??= crearLimitadores())

async function enviar(tipo: TipoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const campos: Record<string, unknown> = {}
  for (const [clave, valor] of formData.entries()) {
    // Los campos internos de Next ($ACTION_...) y los archivos no se usan.
    if (typeof valor === 'string' && !clave.startsWith('$')) campos[clave] = valor
  }
  const idioma: Idioma = esIdioma(campos.idioma) ? campos.idioma : 'es'
  const [payload, cabeceras] = await Promise.all([getPayload({ config }), headers()])
  return procesarEnvio({
    campos,
    idioma,
    ip: obtenerIP(cabeceras, env.proxyConfiable),
    limitadores,
    payload,
    secreto: env.payloadSecret,
    tipo,
    tokenNuevo: () => crearToken(tipo, env.payloadSecret),
  })
}

export async function enviarUnete(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  return enviar('unete', formData)
}

export async function enviarPatrocinio(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  return enviar('patrocinio', formData)
}
