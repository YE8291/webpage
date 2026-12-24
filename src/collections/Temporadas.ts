import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { ValidationError } from 'payload'

import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

// useAsTitle necesita texto: se arma "Temporada 2026" a partir del año.
// También se avisa si el año ya existe, incluso al guardar borradores (la base de datos solo lo
// detectaría al publicar).
const armarTitulo: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data) return data
  const anio = data.anio ?? originalDoc?.anio
  data.titulo = anio ? `Temporada ${anio}` : undefined
  if (anio) {
    const { totalDocs } = await req.payload.count({
      collection: 'temporadas',
      overrideAccess: true,
      req,
      trash: true,
      where: {
        and: [
          { anio: { equals: anio } },
          ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
        ],
      },
    })
    if (totalDocs > 0) {
      throw new ValidationError(
        {
          collection: 'temporadas',
          errors: [
            {
              message: 'Ya existe una temporada con ese año. / A season with that year already exists.',
              path: 'anio',
            },
          ],
          req,
        },
        req.t,
      )
    }
  }
  return data
}

export const Temporadas: CollectionConfig = {
  slug: 'temporadas',
  labels: {
    plural: t('Temporadas', 'Seasons'),
    singular: t('Temporada', 'Season'),
  },
  admin: {
    defaultColumns: ['titulo', 'nombreJuego', '_status', 'updatedAt', 'listoParaRevision'],
    description: t(
      'Historia del equipo año por año: el juego, los resultados y los premios.',
      'The team’s history year by year: the game, results and awards.',
    ),
    group: t('Equipo', 'Team'),
    useAsTitle: 'titulo',
  },
  access: accesoContenido,
  defaultSort: '-anio',
  hooks: {
    ...ganchosContenido,
    beforeValidate: [armarTitulo],
  },
  trash: true,
  versions: versionesConBorrador,
  fields: [
    {
      name: 'titulo',
      type: 'text',
      admin: { hidden: true },
      label: t('Título', 'Title'),
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: t('General', 'General'),
          fields: [
            {
              name: 'anio',
              type: 'number',
              admin: {
                description: t(
                  'Año de la temporada, por ejemplo 2026. No se puede repetir.',
                  'Season year, for example 2026. It cannot be repeated.',
                ),
              },
              hooks: { beforeDuplicate: [() => null] },
              index: true,
              label: t('Año', 'Year'),
              max: 2100,
              min: 1992,
              required: true,
              unique: true,
            },
            {
              name: 'nombreJuego',
              type: 'text',
              admin: {
                description: t(
                  'Nombre oficial del juego de esa temporada.',
                  'Official name of that season’s game.',
                ),
              },
              label: t('Nombre del juego', 'Game name'),
            },
            {
              name: 'resumen',
              type: 'textarea',
              admin: {
                description: t(
                  'Qué pasó en la temporada, en pocas frases.',
                  'What happened during the season, in a few sentences.',
                ),
              },
              label: t('Resumen', 'Summary'),
              localized: true,
            },
          ],
        },
        {
          label: t('Resultados y premios', 'Results and awards'),
          fields: [
            {
              name: 'resultados',
              type: 'array',
              admin: {
                description: t(
                  'Un renglón por evento en el que participó el equipo.',
                  'One row per event the team took part in.',
                ),
                initCollapsed: false,
              },
              fields: [
                {
                  name: 'evento',
                  type: 'text',
                  label: t('Evento', 'Event'),
                  required: true,
                },
                {
                  name: 'resultado',
                  type: 'text',
                  admin: {
                    description: t(
                      'Cómo le fue al equipo en ese evento.',
                      'How the team did at that event.',
                    ),
                  },
                  label: t('Resultado', 'Result'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
              ],
              label: t('Resultados', 'Results'),
              labels: { plural: t('Resultados', 'Results'), singular: t('Resultado', 'Result') },
            },
            {
              name: 'premios',
              type: 'array',
              admin: { initCollapsed: false },
              fields: [
                {
                  name: 'nombre',
                  type: 'text',
                  label: t('Nombre del premio', 'Award name'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
                {
                  name: 'evento',
                  type: 'text',
                  label: t('Evento', 'Event'),
                },
              ],
              label: t('Premios', 'Awards'),
              labels: { plural: t('Premios', 'Awards'), singular: t('Premio', 'Award') },
            },
          ],
        },
      ],
    },
    campoListoParaRevision(),
  ],
}
