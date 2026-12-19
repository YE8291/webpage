import type { CollectionBeforeDeleteHook, CollectionSlug } from 'payload'
import { APIError } from 'payload'

/**
 * Impide eliminar un documento que otros contenidos todavía usan (una división con áreas,
 * un nivel con patrocinadores). Incluye los que están en la papelera o solo como borrador.
 */
export const bloquearSiEstaEnUso =
  (opciones: {
    campo: string
    coleccionQueLoUsa: CollectionSlug
    mensaje: string
  }): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const { payload } = req
    const { totalDocs } = await payload.count({
      collection: opciones.coleccionQueLoUsa,
      overrideAccess: true,
      req,
      trash: true,
      where: { [opciones.campo]: { equals: id } },
    })
    if (totalDocs > 0) throw new APIError(opciones.mensaje.replaceAll('{n}', String(totalDocs)), 409)
  }
