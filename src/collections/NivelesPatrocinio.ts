import type { CollectionConfig } from 'payload'

import { isAdminOrEditor } from '../access'
import { campoColor } from '../fields/color'
import { t } from '../fields/etiquetas'
import { anotarBorrado } from '../hooks/actividad'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { bloquearSiEstaEnUso } from '../hooks/enUso'

export const NivelesPatrocinio: CollectionConfig = {
  slug: 'niveles-patrocinio',
  labels: {
    plural: t('Niveles de patrocinio', 'Sponsorship levels'),
    singular: t('Nivel de patrocinio', 'Sponsorship level'),
  },
  admin: {
    defaultColumns: ['nombre', 'orden', 'color', 'updatedAt'],
    description: t(
      'Los niveles agrupan a los patrocinadores (por ejemplo, Oro, Plata y Bronce). Puedes agregar, renombrar y reordenar niveles.',
      'Levels group the sponsors (for example, Gold, Silver and Bronze). You can add, rename and reorder levels.',
    ),
    group: t('Patrocinio', 'Sponsorship'),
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
        campo: 'nivel',
        coleccionQueLoUsa: 'patrocinadores',
        mensaje:
          'No se puede eliminar este nivel porque {n} patrocinador(es) todavía lo usan. Cámbialos de nivel primero. / This level cannot be deleted because {n} sponsor(s) still use it. Move them to another level first.',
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
      name: 'orden',
      type: 'number',
      admin: {
        description: t(
          'Los números menores aparecen primero: 1 para el nivel más alto.',
          'Lower numbers appear first: 1 for the highest level.',
        ),
        position: 'sidebar',
      },
      defaultValue: 100,
      label: t('Orden', 'Order'),
    },
    campoColor({
      descripcion: t(
        'Color del nivel en formato hexadecimal, por ejemplo #D4AF37 (dorado).',
        'Level colour in hexadecimal format, for example #D4AF37 (gold).',
      ),
      ejemplo: '#D4AF37',
      etiqueta: t('Color', 'Colour'),
      name: 'color',
      sidebar: true,
    }),
    {
      name: 'beneficios',
      type: 'array',
      admin: {
        description: t(
          'Lista de lo que recibe un patrocinador de este nivel.',
          'List of what a sponsor at this level receives.',
        ),
        initCollapsed: false,
      },
      fields: [
        {
          name: 'texto',
          type: 'text',
          label: t('Beneficio', 'Benefit'),
          localized: true,
          required: true,
          validate: obligatorioEnEspanol,
        },
      ],
      label: t('Beneficios', 'Benefits'),
      labels: { plural: t('Beneficios', 'Benefits'), singular: t('Beneficio', 'Benefit') },
    },
  ],
}
