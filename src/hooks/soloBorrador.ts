import type {
  CollectionBeforeChangeHook,
  CollectionBeforeOperationHook,
  GlobalBeforeChangeHook,
  GlobalBeforeOperationHook,
} from 'payload'
import { APIError } from 'payload'

import { esColaborador } from '../access'

// Reglas del colaborador: solo guarda borradores. Se aplican en el servidor, antes de que Payload
// decida qué se escribe, así que valen para la API REST, la API local, ediciones masivas,
// duplicar, autoguardado y restaurar versiones.
//
// Por qué hace falta (Payload 3.97): una petición de actualización sin ?draft=true, o con
// _status: 'published' en el cuerpo, publica o modifica la versión en vivo aunque se haya
// pedido draft=true. Por eso aquí se fuerza draft=true y se descarta cualquier _status.

export const mensajeSoloBorrador =
  'Los colaboradores solo pueden guardar borradores; un editor o administrador debe publicar. / Contributors can only save drafts; an editor or administrator must publish.'
export const mensajeSinRestaurar =
  'Los colaboradores no pueden restaurar versiones. Pide a un editor o administrador que lo haga. / Contributors cannot restore versions. Ask an editor or administrator to do it.'

const quitarEstado = <T>(data: T): T => {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const copia = { ...(data as Record<string, unknown>) }
    delete copia._status
    return copia as T
  }
  return data
}

const forzarArgumentos = <T extends Record<string, unknown>>(args: T): T => ({
  ...args,
  data: quitarEstado(args.data),
  draft: true,
  publishAllLocales: false,
  publishSpecificLocale: undefined,
  unpublishAllLocales: false,
})

export const soloBorradorColaborador: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (!esColaborador(req.user)) return
  if (operation === 'restoreVersion') throw new APIError(mensajeSinRestaurar, 403)
  if (operation === 'create' || operation === 'update') return forzarArgumentos(args)
}

export const soloBorradorColaboradorGlobal: GlobalBeforeOperationHook = ({ args, operation, req }) => {
  if (!esColaborador(req.user)) return
  if (operation === 'restoreVersion') throw new APIError(mensajeSinRestaurar, 403)
  if (operation === 'update') return forzarArgumentos(args)
}

// Segunda barrera: si por cualquier otra vía llegara una publicación de un colaborador, se rechaza.
export const impedirPublicarColaborador: CollectionBeforeChangeHook & GlobalBeforeChangeHook = ({
  data,
  req,
}) => {
  if (esColaborador(req.user) && data?._status === 'published') {
    throw new APIError(mensajeSoloBorrador, 403)
  }
  return data
}
