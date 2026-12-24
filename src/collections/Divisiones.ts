import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { t } from '../fields/etiquetas'
import { anotarBorrado } from '../hooks/actividad'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { bloquearSiEstaEnUso } from '../hooks/enUso'

export const Divisiones: CollectionConfig = {
  slug: 'divisiones',
  labels: {
    plural: t('Divisiones', 'Divisions'),
    singular: t('División', 'Division'),
  },
  admin: {
    defaultColumns: ['nombre', 'orden', 'updatedAt'],
    description: t(
      'Las divisiones agrupan las áreas del equipo (por ejemplo, Administración o Ingeniería). Puedes crear, renombrar y reordenar divisiones cuando el equipo se reestructure.',
      'Divisions group the team areas (for example, Administration or Engineering). You can create, rename and reorder divisions when the team restructures.',
    ),
    group: t('Equipo', 'Team'),
    useAsTitle: 'nombre',
  },
  access: {
    create: isAdminOrEditor,
    delete: isAdminOrEditor,
    read: () => true,
    update: isAdminOrEditor,
  },
  defaultSort: 'orden',
  hooks: {
    afterDelete: [anotarBorrado],
    beforeDelete: [
      bloquearSiEstaEnUso({
        campo: 'division',
        coleccionQueLoUsa: 'areas',
        mensaje:
          'No se puede eliminar esta división porque {n} área(s) todavía la usan. Mueve esas áreas a otra división primero. / This division cannot be deleted because {n} area(s) still use it. Move those areas to another division first.',
      }),
    ],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      label: t('Nombre', 'Name'),
      localized: true,
      required: true,
      validate: obligatorioEnEspanol,
    },
    {
      name: 'descripcion',
      type: 'textarea',
      admin: {
        description: t(
          'Frase corta que explica qué hace esta división.',
          'Short sentence explaining what this division does.',
        ),
      },
      label: t('Descripción', 'Description'),
      localized: true,
    },
    {
      name: 'orden',
      type: 'number',
      admin: {
        description: t(
          'Los números menores aparecen primero (1, 2, 3...).',
          'Lower numbers appear first (1, 2, 3...).',
        ),
        position: 'sidebar',
      },
      defaultValue: 100,
      label: t('Orden', 'Order'),
    },
  ],
}
