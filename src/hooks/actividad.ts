// Anota en el registro de actividad lo que se publica, despublica, envía a la papelera o borra.

import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  GlobalAfterChangeHook,
  GlobalBeforeChangeHook,
  PayloadRequest,
  StaticLabel,
} from 'payload'

import { nombrePersona, origenDe, registrar, type Evento } from '../lib/actividad'

type Documento = Record<string, unknown>

const texto = (valor: unknown): string => {
  if (typeof valor === 'string') return valor
  if (valor && typeof valor === 'object') return texto((valor as Documento).es)
  return ''
}

const enEspanol = (etiqueta: unknown, respaldo: string): string => {
  const e = etiqueta as StaticLabel | undefined
  if (e && typeof e === 'object') return e.es ?? respaldo
  return typeof e === 'string' ? e : respaldo
}

const clave = (slug: string, id: unknown) => `estadoAntes:${slug}:${String(id)}`

async function anotar(req: PayloadRequest, evento: Evento, detalle: string): Promise<void> {
  const u = req.user
  if (u?.collection !== 'users') return
  registrar(req.payload, await req.transactionID, {
    ...origenDe(req.headers),
    detalle,
    evento,
    persona: nombrePersona(u),
    usuario: u.id as number,
  })
}

const sinFallar = async (req: PayloadRequest, tarea: () => Promise<void>): Promise<void> => {
  try {
    await tarea()
  } catch (error) {
    req.payload.logger.error({ msg: 'No se pudo anotar la actividad', nombreError: (error as Error)?.name ?? null })
  }
}

// "Despublicar" y "guardar un borrador sobre algo publicado" devuelven lo mismo en los ganchos.
// Se distinguen mirando si el documento principal sigue publicado antes y después.
export const recordarEstado: CollectionBeforeChangeHook = async ({ collection, data, operation, originalDoc, req }) => {
  if (operation !== 'update' || data._status === 'published' || !originalDoc?.id) return data
  await sinFallar(req, async () => {
    const actual = await req.payload.db.findOne<Documento & { id: number }>({
      collection: collection.slug as 'areas',
      req,
      where: { id: { equals: originalDoc.id } },
    })
    req.context[clave(collection.slug, originalDoc.id)] = actual?._status
  })
  return data
}

export const anotarContenido: CollectionAfterChangeHook = async ({ collection, doc, previousDoc, req }) => {
  await sinFallar(req, async () => {
    const titulo = collection.slug === 'mensajes' ? `n.º ${doc.id}` : texto(doc[collection.admin?.useAsTitle ?? 'id'])
    const detalle = `${enEspanol(collection.labels?.singular, collection.slug)} «${titulo || '(sin título)'}»`
    const antes = req.context[clave(collection.slug, doc.id)]
    if (doc.deletedAt) {
      if (!previousDoc?.deletedAt) await anotar(req, 'papelera', detalle)
      return
    }
    if (doc._status === 'published') return anotar(req, 'publicar', detalle)
    if (antes === 'published') {
      const actual = await req.payload.db.findOne<Documento & { id: number }>({
        collection: collection.slug as 'areas',
        req,
        where: { id: { equals: doc.id } },
      })
      if (actual?._status === 'draft') await anotar(req, 'despublicar', detalle)
    }
  })
  return doc
}

export const anotarBorrado: CollectionAfterDeleteHook = async ({ collection, doc, id, req }) => {
  await sinFallar(req, () => {
    const titulo = collection.slug === 'mensajes' ? `n.º ${id}` : texto(doc[collection.admin?.useAsTitle ?? 'id'])
    return anotar(req, 'borrar', `${enEspanol(collection.labels?.singular, collection.slug)} «${titulo || '(sin título)'}»`)
  })
  return doc
}

/** Para las colecciones sin borradores: papelera (Imágenes) y borrado. */
export const ganchosBorrado = {
  afterChange: [anotarContenido],
  afterDelete: [anotarBorrado],
}

export const recordarEstadoGlobal: GlobalBeforeChangeHook = async ({ data, global, req }) => {
  if (data._status === 'published') return data
  await sinFallar(req, async () => {
    const actual = await req.payload.db.findGlobal({ req, slug: global.slug })
    req.context[clave(global.slug, 'global')] = (actual as Documento | undefined)?._status
  })
  return data
}

export const anotarGlobal: GlobalAfterChangeHook = async ({ doc, global, req }) => {
  await sinFallar(req, async () => {
    const detalle = enEspanol(global.label, global.slug)
    if (doc._status === 'published') return anotar(req, 'publicar', detalle)
    if (req.context[clave(global.slug, 'global')] === 'published') {
      const actual = (await req.payload.db.findGlobal({ req, slug: global.slug })) as Documento
      if (actual?._status === 'draft') await anotar(req, 'despublicar', detalle)
    }
  })
  return doc
}
