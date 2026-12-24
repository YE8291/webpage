import type { CheckboxField, CollectionConfig, GlobalConfig } from 'payload'

import {
  crearContenido,
  editarContenido,
  eliminarContenido,
  esPersonal,
  leerContenido,
  leerVersiones,
} from '../access'
import { t } from '../fields/etiquetas'
import { anotarBorrado, anotarContenido, recordarEstado } from '../hooks/actividad'
import { apagarRevision, avisarColeccion } from '../hooks/avisos'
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

/** Ganchos del contenido con borradores: colaboradores solo borrador y avisos por correo. */
export const ganchosContenido = {
  afterChange: [avisarColeccion, anotarContenido],
  afterDelete: [anotarBorrado],
  beforeChange: [impedirPublicarColaborador, apagarRevision, recordarEstado],
  beforeOperation: [soloBorradorColaborador],
} satisfies CollectionConfig['hooks']

/**
 * Casilla con la que un colaborador pide revisión. Todo lo que tenga borradores debe incluirla.
 * Al pasar de apagada a encendida se avisa por correo; al publicar se apaga sola.
 */
export const campoListoParaRevision = (): CheckboxField => ({
  name: 'listoParaRevision',
  type: 'checkbox',
  // Es un dato interno: el público no lo recibe.
  access: { read: ({ req: { user } }) => esPersonal(user) },
  admin: {
    description: t(
      'Márcala cuando termines para avisar a editores y administradores que ya se puede revisar y publicar. Se apaga sola al publicar.',
      'Tick it when you are done to tell editors and administrators it can be reviewed and published. It turns itself off on publishing.',
    ),
    position: 'sidebar',
  },
  defaultValue: false,
  hooks: { beforeDuplicate: [() => false] },
  index: true,
  label: t('Listo para revisión', 'Ready for review'),
})

export type VersionesGlobal = NonNullable<GlobalConfig['versions']>
