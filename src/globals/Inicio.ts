import type { GlobalConfig } from 'payload'

import { editarGlobal, esAdminOEditor, esColaborador, leerVersiones } from '../access'
import { campoListoParaRevision, versionesConBorrador } from '../collections/comun'
import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { campoImagen } from '../fields/imagenes'
import { campoURL } from '../fields/url'
import { urlVistaPrevia } from '../lib/vistaPrevia'
import { anotarGlobal, recordarEstadoGlobal } from '../hooks/actividad'
import { apagarRevision, avisarGlobal } from '../hooks/avisos'
import { impedirPublicarColaborador, soloBorradorColaboradorGlobal } from '../hooks/soloBorrador'


export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: t('Página de inicio', 'Home page'),
  admin: {
    description: t(
      'Textos e imágenes de la página principal del sitio.',
      'Texts and images of the site’s main page.',
    ),
    group: t('Contenido', 'Content'),
    preview: (_doc, { locale }) => urlVistaPrevia('inicio', null, String(locale ?? 'es')),
  },
  access: {
    read: ({ req: { user } }) => {
      if (esAdminOEditor(user) || esColaborador(user)) return true
      return { _status: { equals: 'published' } }
    },
    readVersions: leerVersiones,
    update: editarGlobal,
  },
  hooks: {
    afterChange: [avisarGlobal, anotarGlobal],
    beforeChange: [impedirPublicarColaborador, apagarRevision, recordarEstadoGlobal],
    beforeOperation: [soloBorradorColaboradorGlobal],
  },
  versions: versionesConBorrador,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: t('Portada', 'Hero'),
          fields: [
            {
              name: 'heroTitulo',
              type: 'text',
              label: t('Título principal', 'Main title'),
              localized: true,
              required: true,
              validate: obligatorioEnEspanol,
            },
            {
              name: 'heroTexto',
              type: 'textarea',
              admin: {
                description: t(
                  'Frase breve debajo del título principal.',
                  'Short sentence below the main title.',
                ),
              },
              label: t('Texto de la portada', 'Hero text'),
              localized: true,
            },
            campoImagen({ etiqueta: t('Imagen de la portada', 'Hero image'), name: 'heroImagen' }),
            {
              name: 'heroBotonTexto',
              type: 'text',
              admin: {
                description: t(
                  'Texto del botón. Si lo dejas vacío, no se muestra el botón.',
                  'Button text. If left empty, the button is not shown.',
                ),
              },
              label: t('Texto del botón', 'Button text'),
              localized: true,
            },
            campoURL({
              descripcion: t(
                'A dónde lleva el botón. Puede ser una dirección completa (https://...) o una página del sitio, como /actividades.',
                'Where the button goes. It can be a full address (https://...) or a page of the site, such as /actividades.',
              ),
              etiqueta: t('Enlace del botón', 'Button link'),
              name: 'heroBotonURL',
              permitirRutaInterna: true,
            }),
          ],
        },
        {
          label: t('Quiénes somos', 'About us'),
          fields: [
            {
              name: 'quienesSomos',
              type: 'textarea',
              admin: {
                description: t(
                  'Presentación del equipo para la página de inicio.',
                  'Team introduction for the home page.',
                ),
                rows: 6,
              },
              label: t('Texto "Quiénes somos"', '"About us" text'),
              localized: true,
            },
            {
              name: 'cifras',
              type: 'array',
              admin: {
                description: t(
                  'Números destacados. Ejemplo: valor "8291", etiqueta "Número del equipo".',
                  'Highlighted figures. Example: value "8291", label "Team number".',
                ),
                initCollapsed: false,
              },
              fields: [
                {
                  name: 'valor',
                  type: 'text',
                  admin: { description: t('Ejemplo: 8291, 12 o 5+', 'Example: 8291, 12 or 5+') },
                  label: t('Valor', 'Value'),
                  required: true,
                },
                {
                  name: 'etiqueta',
                  type: 'text',
                  label: t('Etiqueta', 'Label'),
                  localized: true,
                  required: true,
                  validate: obligatorioEnEspanol,
                },
              ],
              label: t('Cifras', 'Figures'),
              labels: { plural: t('Cifras', 'Figures'), singular: t('Cifra', 'Figure') },
            },
          ],
        },
        {
          label: t('Secciones', 'Sections'),
          fields: [
            {
              name: 'mostrarActividadesProximas',
              type: 'checkbox',
              admin: {
                description: t(
                  'Muestra en la página de inicio las próximas actividades.',
                  'Shows upcoming activities on the home page.',
                ),
              },
              defaultValue: true,
              label: t('Mostrar próximas actividades', 'Show upcoming activities'),
            },
            {
              name: 'mostrarPatrocinadoresDestacados',
              type: 'checkbox',
              admin: {
                description: t(
                  'Muestra en la página de inicio a los patrocinadores marcados como destacados.',
                  'Shows the sponsors marked as featured on the home page.',
                ),
              },
              defaultValue: true,
              label: t('Mostrar patrocinadores destacados', 'Show featured sponsors'),
            },
          ],
        },
      ],
    },
    campoListoParaRevision(),
  ],
}
