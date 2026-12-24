// Preparación de las pruebas que usan la base de datos.
//
// SEGURIDAD: las pruebas solo corren contra una base cuyo nombre termina en "_test" y que sea
// distinta de la base del sitio (DATABASE_URL). Se leen de TEST_DATABASE_URL y NUNCA se usa
// DATABASE_URL. Además, la base debe estar sin contenido ni usuarios (salvo restos de pruebas
// anteriores, que se limpian por su prefijo): así, aunque alguien apunte TEST_DATABASE_URL a una
// base real con nombre engañoso, las pruebas se niegan a tocarla.

import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Payload } from 'payload'

import { esperarEnvios } from '../src/lib/correo'

export const prefijo = 'prueba-automatica'

try {
  process.loadEnvFile?.('.env')
} catch {
  // Sin .env: se usan las variables del entorno.
}

export function urlBaseDePrueba(): string {
  const url = process.env.TEST_DATABASE_URL?.trim()
  if (!url) {
    throw new Error(
      'Falta TEST_DATABASE_URL. Las pruebas necesitan una base de datos PostgreSQL propia, vacía y con nombre terminado en "_test" (ver README, sección Pruebas).',
    )
  }
  const nombre = nombreBase(url)
  if (!/_test$/.test(nombre)) {
    throw new Error(
      `Me niego a correr: la base "${nombre}" no parece de pruebas (su nombre debe terminar en "_test").`,
    )
  }
  const real = process.env.DATABASE_URL?.trim()
  if (real && mismaBase(real, url)) {
    throw new Error('Me niego a correr: TEST_DATABASE_URL apunta a la misma base que DATABASE_URL.')
  }
  return url
}

export const nombreBase = (url: string): string => decodeURIComponent(new URL(url).pathname.replace(/^\//, ''))

const mismaBase = (a: string, b: string): boolean => {
  const ua = new URL(a)
  const ub = new URL(b)
  return ua.hostname === ub.hostname && (ua.port || '5432') === (ub.port || '5432') && nombreBase(a) === nombreBase(b)
}

const coleccionesQueDebenEstarVacias = [
  'areas',
  'actividades',
  'divisiones',
  'media',
  'mensajes',
  'niveles-patrocinio',
  'patrocinadores',
  'robots',
  'temporadas',
  'herramientas',
] as const

let instancia: Payload | null = null

/** Payload conectado a la base de pruebas, con las migraciones aplicadas. */
export async function iniciar(): Promise<Payload> {
  if (instancia) return instancia
  const url = urlBaseDePrueba()
  // Todo lo que carga la configuración lee estas variables: se fijan antes de importarla.
  process.env.DATABASE_URL = url
  process.env.PAYLOAD_SECRET ||= 'secreto-solo-para-pruebas-automaticas'
  process.env.NEXT_PUBLIC_SERVER_URL ||= 'http://127.0.0.1:3104'
  process.env.MEDIA_DIR = mkdtempSync(path.join(tmpdir(), 'pruebas-media-'))
  // Las pruebas nunca envían correo real, aunque .env tenga SMTP configurado.
  delete process.env.SMTP_HOST

  const { getPayload } = await import('payload')
  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  await payload.db.migrate()
  await limpiar(payload)

  for (const coleccion of coleccionesQueDebenEstarVacias) {
    const { totalDocs } = await payload.count({ collection: coleccion, overrideAccess: true, trash: true })
    if (totalDocs > 0) {
      throw new Error(
        `Me niego a correr: la base de pruebas tiene contenido en "${coleccion}". Usa una base vacía exclusiva para pruebas.`,
      )
    }
  }
  const { totalDocs: usuarios } = await payload.count({ collection: 'users', overrideAccess: true })
  if (usuarios > 0) throw new Error('Me niego a correr: la base de pruebas ya tiene usuarios que no son de pruebas.')
  // Solo después de comprobar que es una base de pruebas.
  await limpiarSeguridad(payload)
  instancia = payload
  return payload
}

/** Registro de actividad, dispositivos y estado de las tareas. */
export async function limpiarSeguridad(payload: Payload): Promise<void> {
  await esperarEnvios()
  await payload.db.deleteMany({ collection: 'registro-actividad', where: {} })
  await payload.db.deleteMany({ collection: 'dispositivos', where: {} })
  await payload.updateGlobal({ data: { resumenHasta: null }, overrideAccess: true, slug: 'estado-tareas' })
}

/** Borra solo lo que crearon las pruebas (usuarios con el prefijo). */
export async function limpiar(payload: Payload): Promise<void> {
  // Contenido de pruebas anteriores que no terminaron bien (todo lo de las pruebas lleva el prefijo).
  await payload.delete({ collection: 'mensajes', overrideAccess: true, where: { correo: { like: prefijo } } })
  await payload.delete({ collection: 'areas', overrideAccess: true, trash: true, where: { nombre: { like: prefijo } } })
  await payload.delete({ collection: 'divisiones', overrideAccess: true, where: { nombre: { like: prefijo } } })
  await payload.delete({
    collection: 'users',
    overrideAccess: true,
    where: { email: { like: `${prefijo}` } },
  })
}

/** Crea los tres usuarios de prueba. El primero (administrador) lo exige la regla del primer usuario. */
export async function crearUsuarios(payload: Payload) {
  const crear = (rol: 'admin' | 'editor' | 'colaborador') =>
    payload.create({
      collection: 'users',
      data: { email: `${prefijo}-${rol}@ejemplo.test`, nombre: rol, password: 'Clave-de-prueba-123', rol },
      overrideAccess: true,
    })
  const admin = await crear('admin')
  const editor = await crear('editor')
  const colaborador = await crear('colaborador')
  return { admin, colaborador, editor }
}

export async function cerrar(payload: Payload): Promise<void> {
  await esperarEnvios()
  await limpiar(payload)
  await limpiarSeguridad(payload)
  await payload.destroy()
}
