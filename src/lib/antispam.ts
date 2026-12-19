// Antispam sin servicios externos: token firmado con la hora de carga (tiempo mínimo de llenado,
// caducidad y marca única contra envíos repetidos), campo trampa y límite de envíos por IP.
// Funciones sin dependencias de Next ni de Payload, para poder probarlas.

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

import { cabecerasIPValidas, type CabeceraIP } from './cabecerasIP'

/** Tiempo mínimo entre que se abre el formulario y se envía (una persona tarda más). */
export const tiempoMinimoMs = 3_000
/** Un formulario abierto más tiempo que esto debe volver a cargarse. */
export const vigenciaTokenMs = 2 * 60 * 60 * 1000

const firmar = (secreto: string, datos: string) =>
  createHmac('sha256', secreto).update(datos).digest('base64url').slice(0, 32)

/** Token del formulario: "hora.marca.firma". La firma liga el token al tipo de formulario. */
export function crearToken(tipo: string, secreto: string, ahora = Date.now()): string {
  const hora = ahora.toString(36)
  const marca = randomBytes(12).toString('base64url')
  return `${hora}.${marca}.${firmar(secreto, `${tipo}.${hora}.${marca}`)}`
}

export type VerificacionToken =
  | { marca: string; ok: true }
  | { motivo: 'invalido' | 'caducado' | 'rapido'; ok: false }

export function verificarToken(
  token: unknown,
  tipo: string,
  secreto: string,
  ahora = Date.now(),
): VerificacionToken {
  if (typeof token !== 'string' || token.length > 200) return { motivo: 'invalido', ok: false }
  const partes = token.split('.')
  if (partes.length !== 3) return { motivo: 'invalido', ok: false }
  const [hora = '', marca = '', firma = ''] = partes
  const esperada = Buffer.from(firmar(secreto, `${tipo}.${hora}.${marca}`))
  const recibida = Buffer.from(firma)
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) {
    return { motivo: 'invalido', ok: false }
  }
  const creado = parseInt(hora, 36)
  if (!Number.isFinite(creado)) return { motivo: 'invalido', ok: false }
  const edad = ahora - creado
  if (edad > vigenciaTokenMs) return { motivo: 'caducado', ok: false }
  if (edad < tiempoMinimoMs) return { motivo: 'rapido', ok: false }
  return { marca, ok: true }
}

/** Huella de la marca única, lo que se guarda para detectar el mismo envío repetido. */
export const huellaMarca = (marca: string): string => createHash('sha256').update(marca).digest('hex')

// ---------------------------------------------------------------------------------------------
// IP del visitante
// ---------------------------------------------------------------------------------------------

const esIP = (valor: string): boolean => /^[0-9a-f.:]{2,45}$/i.test(valor) && /[.:]/.test(valor)

type Cabeceras = { get(nombre: string): string | null }

/**
 * IP del visitante, o null si no se conoce. Solo se lee la cabecera indicada por
 * TRUSTED_PROXY_HEADER; sin ella (por defecto) NO se usa ninguna, porque cualquiera puede inventarlas.
 * Con x-forwarded-for se toma la última dirección: es la que agregó nuestro proxy de confianza.
 */
export function obtenerIP(cabeceras: Cabeceras, confiable: CabeceraIP | null): string | null {
  if (!confiable || !(cabecerasIPValidas as readonly string[]).includes(confiable)) return null
  const bruto = cabeceras.get(confiable)
  if (!bruto) return null
  const candidato =
    confiable === 'x-forwarded-for' ? (bruto.split(',').at(-1) ?? '').trim() : bruto.trim()
  return esIP(candidato) ? candidato.toLowerCase() : null
}

// ---------------------------------------------------------------------------------------------
// Límite de envíos
// ---------------------------------------------------------------------------------------------

export type Limitador = {
  /** Registra un intento. Devuelve false si ya se pasó del máximo dentro de la ventana. */
  permitir(clave: string, ahora?: number): boolean
  tamano(): number
}

/**
 * Límite por ventana fija en memoria. Nada se guarda en la base de datos y las claves son huellas
 * (no la IP). El bloqueo termina solo al acabar la ventana, y se reinicia con el servidor.
 */
export function crearLimitador(opciones: {
  maxClaves?: number
  maximo: number
  ventanaMs: number
}): Limitador {
  const { maximo, ventanaMs, maxClaves = 5_000 } = opciones
  const cubetas = new Map<string, { inicio: number; n: number }>()
  return {
    permitir(clave, ahora = Date.now()) {
      if (!cubetas.has(clave) && cubetas.size >= maxClaves) {
        for (const [k, c] of cubetas) if (ahora - c.inicio >= ventanaMs) cubetas.delete(k)
        // Si aun así está llena, se descarta lo más antiguo: nunca crece sin límite.
        while (cubetas.size >= maxClaves) {
          const primera = cubetas.keys().next().value
          if (primera === undefined) break
          cubetas.delete(primera)
        }
      }
      const actual = cubetas.get(clave)
      if (!actual || ahora - actual.inicio >= ventanaMs) {
        cubetas.set(clave, { inicio: ahora, n: 1 })
        return true
      }
      actual.n += 1
      return actual.n <= maximo
    },
    tamano: () => cubetas.size,
  }
}

/** Huella corta de la IP para usarla como clave en memoria (la IP en sí no se conserva). */
export const claveIP = (ip: string, secreto: string): string =>
  createHmac('sha256', secreto).update(`ip:${ip}`).digest('base64url').slice(0, 22)

/** Límites de la acción: por IP conocida, y uno global y más amplio para cuando no se conoce la IP. */
export const limites = {
  /** Intentos por IP y por hora. */
  porIP: { maximo: 10, ventanaMs: 60 * 60 * 1000 },
  /** Intentos por hora entre todas las personas cuya IP no se conoce (comparten un solo cupo). */
  sinIP: { maximo: 60, ventanaMs: 60 * 60 * 1000 },
} as const

export type Limitadores = { porIP: Limitador; sinIP: Limitador }

export const crearLimitadores = (): Limitadores => ({
  porIP: crearLimitador(limites.porIP),
  sinIP: crearLimitador({ ...limites.sinIP, maxClaves: 1 }),
})

/** ¿Se permite este intento? ip es null cuando no se conoce. */
export function permitirIntento(
  limitadores: Limitadores,
  ip: string | null,
  secreto: string,
  ahora = Date.now(),
): boolean {
  if (ip) return limitadores.porIP.permitir(claveIP(ip, secreto), ahora)
  return limitadores.sinIP.permitir('desconocida', ahora)
}
