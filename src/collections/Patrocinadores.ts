import type { CollectionConfig } from 'payload'

import { t } from '../fields/etiquetas'
import { campoImagen, campoOrden } from '../fields/imagenes'
import { campoURL } from '../fields/url'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

export const Patrocinadores: CollectionConfig = {
  slug: 'patrocinadores',
  labels: {
    plural: t('Patrocinadores', 'Sponsors'),
    singular: t('Patrocinador', 'Sponsor'),
  },
  admin: {
    defaultColumns: ['nombre', 'nivel', 'destacado', 'orden', '_status', 'listoParaRevision'],
    description: t(
      'Empresas e instituciones que apoyan al equipo.',
      'Companies and institutions that support the team.',
    ),
    group: t('Patrocinio', 'Sponsorship'),
    useAsTitle: 'nombre',
  },
  access: accesoContenido,
  defaultSort: 'orden',
  hooks: ganchosContenido,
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
              name: 'nivel',
              type: 'relationship',
              admin: {
                description: t(
                  'Nivel de patrocinio (por ejemplo, Oro, Plata o Bronce).',
                  'Sponsorship level (for example, Gold, Silver or Bronze).',
                ),
              },
              label: t('Nivel', 'Level'),
              relationTo: 'niveles-patrocinio',
              required: true,
            },
            campoImagen({
              descripcion: t(
                'Logotipo del patrocinador. Conviene una imagen con fondo transparente (PNG o WebP).',
                'Sponsor logo. An image with a transparent background (PNG or WebP) works best.',
              ),
              etiqueta: t('Logotipo', 'Logo'),
              name: 'logo',
            }),
            {
              name: 'descripcion',
              type: 'textarea',
              admin: {
                description: t(
                  'Opcional. Una o dos frases sobre el patrocinador.',
                  'Optional. One or two sentences about the sponsor.',
                ),
              },
              label: t('Descripción', 'Description'),
              localized: true,
            },
          ],
        },
        {
          label: t('Contacto y redes', 'Contact and social media'),
          fields: [
            campoURL({ etiqueta: t('Sitio web', 'Website'), name: 'sitioWeb' }),
            campoURL({ etiqueta: t('Facebook', 'Facebook'), name: 'facebook' }),
            campoURL({ etiqueta: t('Instagram', 'Instagram'), name: 'instagram' }),
            {
              name: 'telefono',
              type: 'text',
              admin: {
                description: t(
                  'Opcional. Solo números, espacios, + - y paréntesis. Ejemplo: +52 871 000 0000',
                  'Optional. Digits, spaces, + - and parentheses only. Example: +52 871 000 0000',
                ),
              },
              label: t('Teléfono', 'Phone'),
              validate: (valor: string | null | undefined) =>
                !valor || /^[+()\d][\d\s()+.-]{5,24}$/.test(valor)
                  ? true
                  : 'Escribe un teléfono válido, por ejemplo +52 871 000 0000. / Enter a valid phone number, for example +52 871 000 0000.',
            },
          ],
        },
      ],
    },
    {
      name: 'destacado',
      type: 'checkbox',
      admin: {
        description: t(
          'Los patrocinadores destacados pueden mostrarse en la página de inicio.',
          'Featured sponsors can be shown on the home page.',
        ),
        position: 'sidebar',
      },
      defaultValue: false,
      label: t('Destacado', 'Featured'),
    },
    campoOrden(),
    campoListoParaRevision(),
  ],
}
