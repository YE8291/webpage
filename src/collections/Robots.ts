import type { CollectionConfig } from 'payload'
import { urlVistaPrevia } from '../lib/vistaPrevia'

import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { campoGaleria, campoImagen } from '../fields/imagenes'
import { campoSlug, hookSlug } from '../fields/slug'
import { campoTextoEnriquecido } from '../fields/textoEnriquecido'
import { campoURL } from '../fields/url'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

export const Robots: CollectionConfig = {
  slug: 'robots',
  labels: {
    plural: t('Robots', 'Robots'),
    singular: t('Robot', 'Robot'),
  },
  admin: {
    defaultColumns: ['nombre', 'temporada', '_status', 'updatedAt', 'listoParaRevision'],
    description: t(
      'Los robots que ha construido el equipo, uno por temporada.',
      'The robots the team has built, one per season.',
    ),
    group: t('Equipo', 'Team'),
    preview: (doc, { locale }) => urlVistaPrevia('robots', doc?.slug as string | undefined, String(locale ?? 'es')),
    useAsTitle: 'nombre',
  },
  access: accesoContenido,
  defaultSort: '-createdAt',
  hooks: {
    ...ganchosContenido,
    beforeValidate: [hookSlug('nombre', false)],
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
              required: true,
            },
            {
              name: 'temporada',
              type: 'relationship',
              admin: {
                description: t(
                  'Temporada en la que compitió este robot.',
                  'Season in which this robot competed.',
                ),
              },
              label: t('Temporada', 'Season'),
              relationTo: 'temporadas',
              required: true,
            },
            campoTextoEnriquecido({
              etiqueta: t('Descripción', 'Description'),
              name: 'descripcion',
            }),
            campoURL({
              descripcion: t(
                'Opcional. Enlace a un video del robot (por ejemplo, de YouTube).',
                'Optional. Link to a video of the robot (for example, on YouTube).',
              ),
              etiqueta: t('Video', 'Video'),
              name: 'videoURL',
            }),
          ],
        },
        {
          label: t('Especificaciones', 'Specifications'),
          fields: [
            {
              name: 'especificaciones',
              type: 'array',
              admin: {
                description: t(
                  'Datos técnicos. Ejemplo: etiqueta "Peso", valor "50 kg".',
                  'Technical data. Example: label "Weight", value "50 kg".',
                ),
                initCollapsed: false,
              },
              fields: [
                {
                  name: 'etiqueta',
                  type: 'text',
                  label: t('Etiqueta', 'Label'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
                {
                  name: 'valor',
                  type: 'text',
                  label: t('Valor', 'Value'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
              ],
              label: t('Especificaciones', 'Specifications'),
              labels: { plural: t('Datos', 'Items'), singular: t('Dato', 'Item') },
            },
          ],
        },
        {
          label: t('Imágenes', 'Images'),
          fields: [
            campoImagen({ etiqueta: t('Imagen de portada', 'Cover image'), name: 'portada' }),
            campoGaleria(),
          ],
        },
      ],
    },
    campoSlug(),
    campoListoParaRevision(),
  ],
}
