import type { Access, CollectionConfig, Where } from 'payload'

import { esAdminOEditor, esColaborador } from '../access'
import { t } from '../fields/etiquetas'
import { obligatorioEnEspanol } from '../fields/obligatorio'
import { campoOrden } from '../fields/imagenes'
import { campoURL } from '../fields/url'
import { accesoContenido, campoListoParaRevision, ganchosContenido, versionesConBorrador } from './comun'

// El público solo ve las herramientas publicadas y únicamente mientras la sección esté activada
// en Configuración (mostrarHerramientas). Para el personal siempre están visibles.
const leerHerramientas: Access = async ({ req }) => {
  const { user } = req
  if (esAdminOEditor(user)) return true
  const sinPapelera: Where = { deletedAt: { exists: false } }
  if (esColaborador(user)) return sinPapelera

  const configuracion = await req.payload.findGlobal({
    depth: 0,
    overrideAccess: true,
    req,
    select: { mostrarHerramientas: true },
    slug: 'configuracion',
  })
  // Sección apagada: la consulta es válida pero no devuelve nada (lista vacía, o 404 por id).
  if (!configuracion.mostrarHerramientas) return { id: { exists: false } }
  return { and: [{ _status: { equals: 'published' } }, sinPapelera] }
}

export const Herramientas: CollectionConfig = {
  slug: 'herramientas',
  labels: {
    plural: t('Herramientas', 'Tools'),
    singular: t('Herramienta', 'Tool'),
  },
  admin: {
    defaultColumns: ['nombre', 'estado', 'orden', '_status', 'listoParaRevision'],
    description: t(
      'Herramientas y recursos del equipo. La sección se muestra en el sitio solo si la activas en Configuración.',
      'Team tools and resources. The section appears on the site only if you turn it on in Settings.',
    ),
    group: t('Equipo', 'Team'),
    useAsTitle: 'nombre',
  },
  access: { ...accesoContenido, read: leerHerramientas },
  defaultSort: 'orden',
  hooks: ganchosContenido,
  trash: true,
  versions: versionesConBorrador,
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
          'Qué hace la herramienta, en una o dos frases.',
          'What the tool does, in one or two sentences.',
        ),
      },
      label: t('Descripción', 'Description'),
      localized: true,
    },
    campoURL({
      descripcion: t(
        'Dirección donde se usa o se descarga la herramienta.',
        'Address where the tool is used or downloaded.',
      ),
      etiqueta: t('Dirección (URL)', 'Address (URL)'),
      name: 'url',
    }),
    {
      name: 'estado',
      type: 'select',
      admin: { position: 'sidebar' },
      defaultValue: 'en-desarrollo',
      label: t('Estado', 'Status'),
      options: [
        { label: t('En desarrollo', 'In development'), value: 'en-desarrollo' },
        { label: t('Disponible', 'Available'), value: 'disponible' },
      ],
      required: true,
    },
    campoOrden(),
    campoListoParaRevision(),
  ],
}
