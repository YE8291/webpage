import type { CollectionConfig, GlobalConfig } from 'payload'

import {
  crearContenido,
  editarContenido,
  eliminarContenido,
  leerContenido,
  leerVersiones,
} from '../access'
import { impedirPublicarColaborador, soloBorradorColaborador } from '../hooks/soloBorrador'

/** Hasta 20 versiones por documento, con borradores y autoguardado. */
export const versionesConBorrador = {
  drafts: { autosave: { interval: 2000 } },
  maxPerDoc: 20,
} satisfies CollectionConfig['versions']

/**
 * Permisos de las colecciones de contenido con borradores y papelera.
 * Detalle de cada regla en src/access/index.ts.
 */
export const accesoContenido = {
  create: crearContenido,
  delete: eliminarContenido,
  read: leerContenido,
  readVersions: leerVersiones,
  update: editarContenido,
} satisfies CollectionConfig['access']

/** Ganchos que obligan a los colaboradores a guardar solo borradores. */
export const ganchosContenido = {
  beforeChange: [impedirPublicarColaborador],
  beforeOperation: [soloBorradorColaborador],
} satisfies CollectionConfig['hooks']

export type VersionesGlobal = NonNullable<GlobalConfig['versions']>
