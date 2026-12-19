import type { UploadField } from 'payload'

import { t } from './etiquetas'

export const campoImagen = (opciones: {
  descripcion?: { en: string; es: string }
  etiqueta: { en: string; es: string }
  name: string
}): UploadField => ({
  name: opciones.name,
  type: 'upload',
  admin: {
    description:
      opciones.descripcion ??
      t(
        'Elige una imagen de la biblioteca o sube una nueva.',
        'Choose an image from the library or upload a new one.',
      ),
  },
  label: opciones.etiqueta,
  relationTo: 'media',
})

export const campoGaleria = (): UploadField => ({
  name: 'galeria',
  type: 'upload',
  admin: {
    description: t(
      'Imágenes adicionales. Puedes elegir varias y arrastrarlas para cambiar el orden.',
      'Additional images. You can choose several and drag them to change the order.',
    ),
  },
  hasMany: true,
  label: t('Galería', 'Gallery'),
  relationTo: 'media',
})

export const campoOrden = (descripcion?: { en: string; es: string }) =>
  ({
    name: 'orden',
    type: 'number',
    admin: {
      description:
        descripcion ??
        t(
          'Los números menores aparecen primero (1, 2, 3...).',
          'Lower numbers appear first (1, 2, 3...).',
        ),
      position: 'sidebar',
    },
    defaultValue: 100,
    label: t('Orden', 'Order'),
  }) as const
