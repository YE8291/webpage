import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { ValidationError } from 'payload'
import { urlVistaPrevia } from '../lib/vistaPrevia'

import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { campoGaleria, campoImagen } from '../fields/imagenes'
import { campoSlug, hookSlug } from '../fields/slug'
import { campoTextoEnriquecido } from '../fields/textoEnriquecido'
import { campoURL } from '../fields/url'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

// La fecha de fin no puede ser anterior al inicio. Se revisa también en borradores, combinando
// lo enviado con lo que ya estaba guardado (un guardado parcial no debe saltarse la regla).
const validarFechas: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const inicio = data.fechaInicio ?? originalDoc?.fechaInicio
  const fin = data.fechaFin ?? (data.fechaFin === null ? null : originalDoc?.fechaFin)
  if (inicio && fin && new Date(fin).getTime() < new Date(inicio).getTime()) {
    throw new ValidationError(
      {
        collection: 'actividades',
        errors: [
          {
            message:
              'La fecha de fin no puede ser anterior a la de inicio. / The end date cannot be before the start date.',
            path: 'fechaFin',
          },
        ],
        req,
      },
      req.t,
    )
  }
  return data
}

export const Actividades: CollectionConfig = {
  slug: 'actividades',
  labels: {
    plural: t('Actividades', 'Activities'),
    singular: t('Actividad', 'Activity'),
  },
  admin: {
    defaultColumns: ['titulo', 'fechaInicio', 'lugar', 'destacada', '_status', 'listoParaRevision'],
    description: t(
      'Eventos, torneos, talleres y demás actividades del equipo, pasadas y próximas.',
      'Events, tournaments, workshops and other team activities, past and upcoming.',
    ),
    group: t('Contenido', 'Content'),
    preview: (doc, { locale }) => urlVistaPrevia('actividades', doc?.slug as string | undefined, String(locale ?? 'es')),
    useAsTitle: 'titulo',
  },
  access: accesoContenido,
  defaultSort: '-fechaInicio',
  hooks: {
    ...ganchosContenido,
    beforeChange: [...ganchosContenido.beforeChange, validarFechas],
    beforeValidate: [hookSlug('titulo', true)],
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
              name: 'titulo',
              type: 'text',
              label: t('Título', 'Title'),
              localized: true,
              required: true,
              validate: obligatorioEnEspanol,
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
            {
              type: 'row',
              fields: [
                {
                  name: 'fechaInicio',
                  type: 'date',
                  admin: {
                    date: { pickerAppearance: 'dayAndTime' },
                    description: t(
                      'Cuándo empieza. Escribe la hora en el horario local de tu dispositivo (si estás en Torreón, la hora de Torreón); el sitio la muestra siempre en hora de Torreón.',
                      'When it starts. Enter the time in your device’s local time (if you are in Torreón, Torreón time); the site always shows it in Torreón time.',
                    ),
                  },
                  label: t('Fecha de inicio', 'Start date'),
                  required: true,
                },
                {
                  name: 'fechaFin',
                  type: 'date',
                  admin: {
                    date: { pickerAppearance: 'dayAndTime' },
                    description: t(
                      'Opcional. Déjala vacía si dura un solo momento. No puede ser anterior al inicio. La hora se escribe en el horario local de tu dispositivo.',
                      'Optional. Leave empty if it is a single moment. It cannot be before the start. Enter the time in your device’s local time.',
                    ),
                  },
                  label: t('Fecha de fin', 'End date'),
                  validate: (valor: Date | string | null | undefined, { siblingData }: { siblingData: Partial<{ fechaInicio?: string }> }) => {
                    if (!valor || !siblingData?.fechaInicio) return true
                    return new Date(valor).getTime() >= new Date(siblingData.fechaInicio).getTime()
                      ? true
                      : 'La fecha de fin no puede ser anterior a la de inicio. / The end date cannot be before the start date.'
                  },
                },
              ],
            },
            {
              name: 'lugar',
              type: 'text',
              admin: {
                description: t(
                  'Nombre del sitio y ciudad. Ejemplo: "Gimnasio del Bateil, Torreón".',
                  'Venue name and city. Example: "Bateil gymnasium, Torreón".',
                ),
              },
              label: t('Lugar', 'Place'),
              localized: true,
            },
            campoURL({
              descripcion: t(
                'Opcional. Enlace de Google Maps (u otro mapa) del lugar.',
                'Optional. Google Maps (or other map) link to the place.',
              ),
              etiqueta: t('Enlace del mapa', 'Map link'),
              name: 'mapaURL',
            }),
            {
              name: 'costo',
              type: 'text',
              admin: {
                description: t(
                  'Opcional. Texto libre. Ejemplo: "Gratis" o "$50 por persona".',
                  'Optional. Free text. Example: "Free" or "$50 per person".',
                ),
              },
              label: t('Costo', 'Cost'),
              localized: true,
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
    {
      name: 'destacada',
      type: 'checkbox',
      admin: {
        description: t(
          'Las actividades destacadas pueden mostrarse en lugares especiales del sitio.',
          'Featured activities can be shown in special places on the site.',
        ),
        position: 'sidebar',
      },
      defaultValue: false,
      label: t('Destacada', 'Featured'),
    },
    campoListoParaRevision(),
  ],
}
