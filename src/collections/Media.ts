import type { CollectionBeforeChangeHook, CollectionConfig, Where } from 'payload'
import { ValidationError } from 'payload'

import { esAdmin, esAdminOEditor, esColaborador, esPersonal } from '../access'
import { env } from '../env'
import { t } from '../fields/etiquetas'
import { ganchosBorrado } from '../hooks/actividad'
import { obligatorioEnEspanol } from '../fields/obligatorio'

export const tamanoMaximoBytes = 10 * 1024 * 1024
const MiB = 1024 * 1024

// Todo lo que se sube se vuelve a codificar con sharp: se aplica la orientación correcta y se
// descartan los metadatos (EXIF, GPS, cámara, etc.). El original no se guarda tal cual.
const antesDeGuardar: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  const errores: { message: string; path: string }[] = []

  if (req.file && req.file.size > tamanoMaximoBytes) {
    errores.push({
      message: `La imagen pesa más de ${tamanoMaximoBytes / MiB} MB. / The image is larger than ${tamanoMaximoBytes / MiB} MB.`,
      path: 'file',
    })
  }

  const aparecenPersonas = data.aparecenPersonas ?? originalDoc?.aparecenPersonas ?? false
  const autorizada = data.autorizacionConfirmada ?? originalDoc?.autorizacionConfirmada ?? false
  if (aparecenPersonas && autorizada !== true) {
    errores.push({
      message:
        'Si en la foto aparecen personas, confirma que cuentas con su autorización (o la de su madre, padre o tutor si son menores). / If people appear in the photo, confirm you have their permission (or a parent or guardian’s permission for minors).',
      path: 'autorizacionConfirmada',
    })
  }
  // Sin personas no hay nada que autorizar: se guarda siempre como "no" para que no quede un dato engañoso.
  if (!aparecenPersonas) data.autorizacionConfirmada = false

  if (errores.length > 0) {
    throw new ValidationError({ collection: 'media', errors: errores, req }, req.t)
  }

  // Quién subió la imagen: lo fija el servidor, nunca el formulario.
  if (operation === 'create') {
    if (req.user?.collection === 'users') data.subidoPor = req.user.id
  } else if (originalDoc?.subidoPor !== undefined) {
    data.subidoPor = typeof originalDoc.subidoPor === 'object' && originalDoc.subidoPor
      ? originalDoc.subidoPor.id
      : originalDoc.subidoPor
  }
  return data
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    plural: t('Imágenes', 'Images'),
    singular: t('Imagen', 'Image'),
  },
  admin: {
    defaultColumns: ['filename', 'alt', 'aparecenPersonas', 'createdAt'],
    description: t(
      'Fotografías y logotipos para usar en el sitio. Formatos permitidos: JPG, PNG, WebP y AVIF, de hasta 10 MB.',
      'Photos and logos used on the site. Allowed formats: JPG, PNG, WebP and AVIF, up to 10 MB.',
    ),
    group: t('Contenido', 'Content'),
    useAsTitle: 'alt',
  },
  access: {
    // Cualquiera del personal sube. Quien colabora solo edita lo que subió; no elimina.
    create: ({ req: { user } }) => esPersonal(user),
    delete: ({ data, req: { user } }) => {
      if (esAdmin(user)) return true
      if (esAdminOEditor(user)) return Boolean(data?.deletedAt)
      return false
    },
    read: ({ req: { user } }) => {
      if (esAdminOEditor(user)) return true
      return { deletedAt: { exists: false } }
    },
    update: ({ req: { user } }) => {
      if (esAdminOEditor(user)) return true
      if (esColaborador(user)) {
        const propias: Where = {
          and: [{ subidoPor: { equals: user?.id } }, { deletedAt: { exists: false } }],
        }
        return propias
      }
      return false
    },
  },
  defaultSort: '-createdAt',
  hooks: { ...ganchosBorrado, beforeChange: [antesDeGuardar] },
  trash: true,
  upload: {
    adminThumbnail: 'thumbnail',
    crop: false,
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        formatOptions: { format: 'webp', options: { quality: 80 } },
        height: 300,
        width: 400,
      },
      {
        name: 'card',
        formatOptions: { format: 'webp', options: { quality: 80 } },
        height: 600,
        width: 800,
      },
      {
        name: 'large',
        formatOptions: { format: 'webp', options: { quality: 82 } },
        height: undefined,
        width: 1600,
      },
    ],
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // Vuelve a codificar el original (en su mismo formato): corrige la orientación y elimina EXIF/GPS.
    // Además limita el lado mayor para no guardar fotos gigantes.
    resizeOptions: { fit: 'inside', height: 3200, width: 3200, withoutEnlargement: true },
    staticDir: env.mediaDir,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      admin: {
        description: t(
          'Describe la imagen en una frase, para personas que no la pueden ver (accesibilidad). Ejemplo: "Equipo celebrando en el pit".',
          'Describe the image in one sentence, for people who cannot see it (accessibility). Example: "Team celebrating in the pit".',
        ),
      },
      label: t('Texto alternativo', 'Alternative text'),
      localized: true,
      required: true,
      validate: obligatorioEnEspanol,
    },
    {
      name: 'aparecenPersonas',
      type: 'checkbox',
      admin: {
        description: t(
          'Marca esta casilla si en la imagen se ve a una o más personas.',
          'Tick this box if one or more people can be seen in the image.',
        ),
      },
      defaultValue: false,
      label: t('Aparecen personas', 'People appear'),
    },
    {
      name: 'autorizacionConfirmada',
      type: 'checkbox',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.aparecenPersonas),
        description: t(
          'Obligatorio: confirmo que tengo permiso para publicar esta foto. Si hay menores de edad, el permiso debe darlo su madre, padre o tutor.',
          'Required: I confirm I have permission to publish this photo. If minors appear, the permission must come from a parent or guardian.',
        ),
      },
      defaultValue: false,
      label: t('Confirmo que tengo autorización para publicarla', 'I confirm I have permission to publish it'),
    },
    {
      name: 'subidoPor',
      type: 'relationship',
      access: {
        create: () => false,
        read: ({ req: { user } }) => esPersonal(user),
        update: () => false,
      },
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
      label: t('Subida por', 'Uploaded by'),
      relationTo: 'users',
    },
  ],
}
