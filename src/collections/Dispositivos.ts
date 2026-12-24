import type { CollectionConfig } from 'payload'

import { nadie } from '../access'

/** Dispositivos conocidos de cada cuenta (ver src/lib/dispositivos.ts). Nadie los ve ni los toca. */
export const Dispositivos: CollectionConfig = {
  slug: 'dispositivos',
  admin: { hidden: true },
  access: { create: nadie, delete: nadie, read: nadie, update: nadie },
  lockDocuments: false,
  fields: [
    { name: 'usuario', type: 'relationship', index: true, relationTo: 'users' },
    { name: 'huella', type: 'text', index: true, required: true },
    { name: 'navegador', type: 'text' },
    { name: 'sistema', type: 'text' },
    { name: 'ultimoAcceso', type: 'date', required: true },
  ],
}
