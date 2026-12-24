import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  GlobalAfterChangeHook,
  GlobalBeforeChangeHook,
  PayloadRequest,
  StaticLabel,
} from 'payload'

import { esColaborador, esEditor } from '../access'
import { env } from '../env'
import { programarAviso, type TipoAviso } from '../lib/avisos'

type Documento = Record<string, unknown>

// Un contenido publicado ya no está pendiente de revisión. Al restaurar una versión antigua la
// casilla también se apaga: restaurar no es pedir revisión.
export const apagarRevision: CollectionBeforeChangeHook & GlobalBeforeChangeHook = ({
  data,
  originalDoc,
  req,
}) => {
  if ((data._status ?? originalDoc?._status) === 'published' || req.context.isRestoringVersion) {
    data.listoParaRevision = false
  }
  return data
}

const texto = (valor: unknown): string => {
  if (typeof valor === 'string') return valor
  if (valor && typeof valor === 'object') return texto((valor as Documento).es)
  return ''
}

const enEspanol = (etiqueta: StaticLabel | undefined | false, respaldo: string): string =>
  etiqueta && typeof etiqueta === 'object' ? (etiqueta.es ?? respaldo) : (etiqueta || respaldo)

function tipoDeAviso(doc: Documento, anterior: Documento | undefined, req: PayloadRequest): TipoAviso | null {
  const { user } = req
  if (esColaborador(user) && doc.listoParaRevision === true && anterior?.listoParaRevision !== true) {
    return 'revision'
  }
  // Publicar es cualquier guardado que deje el contenido publicado: nuevo, desde borrador o sobre
  // algo ya publicado. Enviar a la papelera no cuenta.
  if (esEditor(user) && doc._status === 'published' && !doc.deletedAt) return 'publicacion'
  return null
}

async function avisar(args: {
  anterior: Documento | undefined
  doc: Documento
  documento: string
  req: PayloadRequest
  ruta: string
  tipoContenido: string
  titulo: string
}): Promise<void> {
  const { req } = args
  const tipo = tipoDeAviso(args.doc, args.anterior, req)
  if (!tipo || req.user?.collection !== 'users') return
  programarAviso(req.payload, await req.transactionID, {
    actor: req.user.nombre,
    actorId: req.user.id,
    documento: args.documento,
    enlace: `${env.serverURL}${req.payload.config.routes.admin}/${args.ruta}`,
    tipo,
    tipoContenido: args.tipoContenido,
    titulo: args.titulo,
  })
}

// Un fallo al preparar el aviso nunca debe impedir el guardado.
const sinFallar = async (req: PayloadRequest, tarea: () => Promise<void>): Promise<void> => {
  try {
    await tarea()
  } catch (error) {
    req.payload.logger.error({ msg: 'No se pudo preparar un aviso', nombreError: (error as Error)?.name ?? null })
  }
}

export const avisarColeccion: CollectionAfterChangeHook = async ({ collection, doc, previousDoc, req }) => {
  await sinFallar(req, () =>
    avisar({
      anterior: previousDoc,
      doc,
      documento: `${collection.slug}:${doc.id}`,
      req,
      ruta: `collections/${collection.slug}/${doc.id}`,
      tipoContenido: enEspanol(collection.labels?.singular as StaticLabel, collection.slug),
      titulo: texto(doc[collection.admin?.useAsTitle ?? 'id']),
    }),
  )
  return doc
}

export const avisarGlobal: GlobalAfterChangeHook = async ({ doc, global, previousDoc, req }) => {
  await sinFallar(req, () => {
    const nombre = enEspanol(global.label as StaticLabel, global.slug)
    return avisar({
      anterior: previousDoc,
      doc,
      documento: `global:${global.slug}`,
      req,
      ruta: `globals/${global.slug}`,
      tipoContenido: 'Página',
      titulo: nombre,
    })
  })
  return doc
}
