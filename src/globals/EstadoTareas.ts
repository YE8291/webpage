import type { GlobalConfig } from 'payload'

/** Hasta dónde llegaron las tareas programadas, para no repetirlas tras un reinicio. */
export const EstadoTareas: GlobalConfig = {
  slug: 'estado-tareas',
  admin: { hidden: true },
  access: { read: () => false, update: () => false },
  fields: [{ name: 'resumenHasta', type: 'date' }],
}
