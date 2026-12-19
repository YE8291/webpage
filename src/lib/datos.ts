// Todas las consultas del sitio público, en un solo módulo.
//
// IMPORTANTE: la API local de Payload se salta el control de acceso por defecto. Aquí SIEMPRE se
// usa overrideAccess: false: así los borradores, la papelera y las herramientas apagadas quedan
// fuera para los visitantes. Solo el personal con sesión en la vista previa ve borradores.
//
// Cada función usa React cache(): dentro de una misma petición (por ejemplo página + metadatos)
// la consulta se hace una sola vez.

import config from '@payload-config'
import { cache } from 'react'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Where } from 'payload'

import { esPersonal } from '../access'
import type { Idioma } from '../i18n/diccionario'
import type {
  Actividade,
  Area,
  Configuracion,
  Divisione,
  Herramienta,
  Inicio,
  Media,
  NivelesPatrocinio,
  Patrocinadore,
  Robot,
  Temporada,
} from '../payload-types'
import { inicioDelDia } from './fecha'

// Solo los campos de una imagen que el sitio usa.
const mediaCampos = {
  alt: true,
  filename: true,
  focalX: true,
  focalY: true,
  height: true,
  mimeType: true,
  sizes: true,
  url: true,
  width: true,
} as const

const populateBase = { media: mediaCampos } as const

const lista = <T>(resultado: { docs: unknown[] }): T[] => resultado.docs as T[]

export const esMedia = (valor: unknown): valor is Media =>
  typeof valor === 'object' && valor !== null && 'id' in valor && 'alt' in valor

export const esObjeto = <T extends object>(valor: unknown): valor is T =>
  typeof valor === 'object' && valor !== null && 'id' in valor

const cliente = cache(() => getPayload({ config }))

/**
 * Usuario del personal si la vista previa está activa. Cada petición revisa la sesión de Payload:
 * una cookie de borrador falsificada, sin sesión válida de personal, no da acceso a nada.
 */
export const usuarioVistaPrevia = cache(async () => {
  const modo = await draftMode()
  if (!modo.isEnabled) return null
  const payload = await cliente()
  const { user } = await payload.auth({ headers: await headers() })
  return user && esPersonal(user) ? user : null
})

async function opciones(idioma: Idioma) {
  const user = await usuarioVistaPrevia()
  return {
    draft: Boolean(user),
    fallbackLocale: 'es' as const,
    locale: idioma,
    overrideAccess: false as const,
    ...(user ? { user } : {}),
  }
}

// ---------------------------------------------------------------------------------------------
// Configuración e inicio
// ---------------------------------------------------------------------------------------------

export const obtenerConfiguracion = cache(async (idioma: Idioma): Promise<Configuracion | null> => {
  const payload = await cliente()
  try {
    return await payload.findGlobal({
      depth: 1,
      fallbackLocale: 'es',
      locale: idioma,
      overrideAccess: false,
      populate: populateBase,
      slug: 'configuracion',
    })
  } catch (error) {
    // Un fallo real (por ejemplo, la base de datos) no debe parecer un sitio vacío con estado 200:
    // se registra y se vuelve a lanzar para que la petición termine en error 500.
    payload.logger.error({ err: error, msg: 'No se pudo leer la configuración del sitio' })
    throw error
  }
})

export const obtenerInicio = cache(async (idioma: Idioma): Promise<Inicio | null> => {
  const payload = await cliente()
  const o = await opciones(idioma)
  try {
    const datos = await payload.findGlobal({ ...o, depth: 1, populate: populateBase, slug: 'inicio' })
    // Si Inicio aún no se ha publicado, la portada usa el nombre del equipo.
    return datos?.heroTitulo ? datos : null
  } catch (error) {
    payload.logger.error({ err: error, msg: 'No se pudo leer la página de inicio' })
    throw error
  }
})

// ---------------------------------------------------------------------------------------------
// Áreas
// ---------------------------------------------------------------------------------------------

export type AreaConDivision = Omit<Area, 'division'> & { division: Divisione | number }

export const listarAreas = cache(async (idioma: Idioma): Promise<AreaConDivision[]> => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'areas',
    depth: 1,
    limit: 200,
    pagination: false,
    populate: { ...populateBase, divisiones: { descripcion: true, nombre: true, orden: true } },
    select: { division: true, nombre: true, orden: true, portada: true, resumen: true, slug: true },
    sort: 'orden',
  })
  return lista<AreaConDivision>(r)
})

export type DivisionConAreas = { areas: AreaConDivision[]; division: Divisione }

/** Áreas agrupadas por división, en el orden de las divisiones. Las divisiones sin áreas no aparecen. */
export const areasPorDivision = cache(async (idioma: Idioma): Promise<DivisionConAreas[]> => {
  const areas = await listarAreas(idioma)
  const grupos = new Map<number, DivisionConAreas>()
  for (const area of areas) {
    if (!esObjeto<Divisione>(area.division)) continue
    const g = grupos.get(area.division.id) ?? { areas: [], division: area.division }
    g.areas.push(area)
    grupos.set(area.division.id, g)
  }
  return [...grupos.values()].sort(
    (a, b) => (a.division.orden ?? 100) - (b.division.orden ?? 100) || a.division.id - b.division.id,
  )
})

export const obtenerArea = cache(async (idioma: Idioma, slug: string) => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'areas',
    depth: 1,
    limit: 1,
    pagination: false,
    populate: { ...populateBase, divisiones: { nombre: true } },
    where: { slug: { equals: slug } },
  })
  return (lista<AreaConDivision>(r)[0] ?? null) as AreaConDivision | null
})

// ---------------------------------------------------------------------------------------------
// Actividades
// ---------------------------------------------------------------------------------------------

const camposListaActividad = {
  costo: true,
  fechaFin: true,
  fechaInicio: true,
  lugar: true,
  portada: true,
  resumen: true,
  slug: true,
  titulo: true,
} as const

/**
 * Próximas: con fecha de fin, hasta que termine; sin fecha de fin, durante todo el día en que
 * empiezan (hora de Torreón). Las pasadas son el complemento.
 */
function filtroProximas(ahora: Date): Where {
  return {
    or: [
      { fechaFin: { greater_than_equal: ahora.toISOString() } },
      {
        and: [
          { fechaFin: { exists: false } },
          { fechaInicio: { greater_than_equal: inicioDelDia(ahora).toISOString() } },
        ],
      },
    ],
  }
}

function filtroPasadas(ahora: Date): Where {
  return {
    or: [
      { fechaFin: { less_than: ahora.toISOString() } },
      {
        and: [
          { fechaFin: { exists: false } },
          { fechaInicio: { less_than: inicioDelDia(ahora).toISOString() } },
        ],
      },
    ],
  }
}

export const listarActividadesProximas = cache(async (idioma: Idioma, limite: number) => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'actividades',
    depth: 1,
    limit: limite,
    pagination: false,
    populate: populateBase,
    select: camposListaActividad,
    sort: 'fechaInicio',
    where: filtroProximas(new Date()),
  })
  return lista<Actividade>(r)
})

export const listarActividadesPasadas = cache(async (idioma: Idioma, limite: number) => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'actividades',
    depth: 1,
    limit: limite,
    pagination: false,
    populate: populateBase,
    select: camposListaActividad,
    sort: '-fechaInicio',
    where: filtroPasadas(new Date()),
  })
  return lista<Actividade>(r)
})

export const obtenerActividad = cache(async (idioma: Idioma, slug: string) => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'actividades',
    depth: 1,
    limit: 1,
    pagination: false,
    populate: populateBase,
    where: { slug: { equals: slug } },
  })
  return lista<Actividade>(r)[0] ?? null
})

// ---------------------------------------------------------------------------------------------
// Patrocinadores
// ---------------------------------------------------------------------------------------------

export const listarNiveles = cache(async (idioma: Idioma): Promise<NivelesPatrocinio[]> => {
  const payload = await cliente()
  const r = await payload.find({
    collection: 'niveles-patrocinio',
    depth: 0,
    fallbackLocale: 'es',
    limit: 50,
    locale: idioma,
    overrideAccess: false,
    pagination: false,
    sort: 'orden',
  })
  return lista<NivelesPatrocinio>(r)
})

export type PatrocinadoresPorNivel = {
  nivel: NivelesPatrocinio
  /** Posición del nivel (0 = el más alto). Define el tamaño con que se muestran. */
  rango: number
  patrocinadores: Patrocinadore[]
}

export const patrocinadoresPorNivel = cache(
  async (idioma: Idioma, soloDestacados: boolean): Promise<PatrocinadoresPorNivel[]> => {
    const payload = await cliente()
    const o = await opciones(idioma)
    const [niveles, r] = await Promise.all([
      listarNiveles(idioma),
      payload.find({
        ...o,
        collection: 'patrocinadores',
        depth: 1,
        limit: 300,
        pagination: false,
        populate: populateBase,
        sort: 'orden',
        ...(soloDestacados ? { where: { destacado: { equals: true } } } : {}),
      }),
    ])
    const patrocinadores = lista<Patrocinadore>(r)
    const grupos: PatrocinadoresPorNivel[] = []
    niveles.forEach((nivel, rango) => {
      const delNivel = patrocinadores.filter((p) =>
        typeof p.nivel === 'object' && p.nivel ? p.nivel.id === nivel.id : p.nivel === nivel.id,
      )
      if (delNivel.length > 0) grupos.push({ nivel, patrocinadores: delNivel, rango })
    })
    return grupos
  },
)

// ---------------------------------------------------------------------------------------------
// Temporadas y robots
// ---------------------------------------------------------------------------------------------

export type RobotConTemporada = Omit<Robot, 'temporada'> & { temporada: Temporada | number }

export const listarTemporadas = cache(async (idioma: Idioma): Promise<Temporada[]> => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'temporadas',
    depth: 0,
    limit: 100,
    pagination: false,
    sort: '-anio',
  })
  return lista<Temporada>(r)
})

export const listarRobots = cache(async (idioma: Idioma): Promise<RobotConTemporada[]> => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'robots',
    depth: 1,
    limit: 300,
    pagination: false,
    populate: { ...populateBase, temporadas: { anio: true } },
    select: { nombre: true, portada: true, slug: true, temporada: true },
    sort: '-createdAt',
  })
  return lista<RobotConTemporada>(r)
})

export const obtenerRobot = cache(async (idioma: Idioma, slug: string) => {
  const payload = await cliente()
  const o = await opciones(idioma)
  const r = await payload.find({
    ...o,
    collection: 'robots',
    depth: 1,
    limit: 1,
    pagination: false,
    populate: { ...populateBase, temporadas: { anio: true, nombreJuego: true } },
    where: { slug: { equals: slug } },
  })
  return (lista<RobotConTemporada>(r)[0] ?? null) as RobotConTemporada | null
})

// ---------------------------------------------------------------------------------------------
// Herramientas
// ---------------------------------------------------------------------------------------------

/**
 * Herramientas visibles. Con la sección apagada devuelve null (la página da 404 y el menú no la
 * muestra). Además, el control de acceso de la colección ya devuelve una lista vacía.
 */
export const obtenerHerramientas = cache(
  async (idioma: Idioma): Promise<Herramienta[] | null> => {
    const configuracion = await obtenerConfiguracion(idioma)
    if (!configuracion?.mostrarHerramientas) return null
    const payload = await cliente()
    const o = await opciones(idioma)
    const r = await payload.find({
      ...o,
      collection: 'herramientas',
      depth: 0,
      limit: 100,
      pagination: false,
      sort: 'orden',
    })
    return lista<Herramienta>(r)
  },
)
