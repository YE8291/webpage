import type { CollectionConfig } from 'payload'
import { urlVistaPrevia } from '../lib/vistaPrevia'

import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { campoGaleria, campoImagen, campoOrden } from '../fields/imagenes'
import { campoSlug, hookSlug } from '../fields/slug'
import { campoTextoEnriquecido } from '../fields/textoEnriquecido'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

export const Areas: CollectionConfig = {
  slug: 'areas',
  labels: {
    plural: t('Áreas', 'Areas'),
    singular: t('Área', 'Area'),
  },
  admin: {
    defaultColumns: ['nombre', 'division', 'orden', '_status', 'updatedAt', 'listoParaRevision'],
    description: t(
      'Cada área es un grupo de trabajo del equipo (por ejemplo, Diseño o Comunicación).',
      'Each area is a working group of the team (for example, Design or Communication).',
    ),
    group: t('Equipo', 'Team'),
    preview: (doc, { locale }) => urlVistaPrevia('areas', doc?.slug as string | undefined, String(locale ?? 'es')),
    useAsTitle: 'nombre',
  },
  access: accesoContenido,
  defaultSort: 'orden',
  hooks: {
    ...ganchosContenido,
    beforeValidate: [hookSlug('nombre', true)],
  },
  trash: true,
  versions: versionesConBorrador,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: t('General', 'General'),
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
              name: 'division',
              type: 'relationship',
              admin: {
                description: t(
                  'División a la que pertenece esta área.',
                  'Division this area belongs to.',
                ),
              },
              label: t('División', 'Division'),
              relationTo: 'divisiones',
              required: true,
            },
            {
              name: 'resumen',
              type: 'textarea',
              admin: {
                description: t(
                  'Una o dos frases que se muestran en las tarjetas y listados.',
                  'One or two sentences shown on cards and lists.',
                ),
              },
              label: t('Resumen', 'Summary'),
              localized: true,
              required: true,
              validate: obligatorioEnEspanol,
            },
          ],
        },
        {
          label: t('Descripción', 'Description'),
          fields: [
            campoTextoEnriquecido({
              etiqueta: t('Descripción completa', 'Full description'),
              name: 'descripcion',
            }),
            {
              name: 'actividadesQueRealiza',
              type: 'array',
              admin: {
                description: t(
                  'Una línea por actividad. Ejemplo: "Diseñar el chasis del robot".',
                  'One line per activity. Example: "Design the robot chassis".',
                ),
                initCollapsed: false,
              },
              fields: [
                {
                  name: 'texto',
                  type: 'text',
                  label: t('Actividad', 'Activity'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
              ],
              label: t('Actividades que realiza', 'Activities it carries out'),
              labels: {
                plural: t('Actividades', 'Activities'),
                singular: t('Actividad', 'Activity'),
              },
            },
          ],
        },
        {
          label: t('Imágenes', 'Images'),
          fields: [
            campoImagen({
              etiqueta: t('Imagen de portada', 'Cover image'),
              name: 'portada',
            }),
            campoGaleria(),
          ],
        },
      ],
    },
    campoSlug(),
    campoOrden(),
    campoListoParaRevision(),
  ],
}
