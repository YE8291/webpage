import type { CollectionBeforeValidateHook, CollectionSlug, TextField } from 'payload'
import { ValidationError } from 'payload'

import { t } from './etiquetas'

/** "Área de Diseño Ñandú" -> "area-de-diseno-nandu" */
export const aSlug = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')

const formatoSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const campoSlug = (): TextField => ({
  name: 'slug',
  type: 'text',
  admin: {
    description: t(
      'Es la parte final de la dirección web. Se crea sola a partir del nombre en español; puedes cambiarla (solo minúsculas, números y guiones). No se puede repetir.',
      'The last part of the web address. It is created from the Spanish name; you can change it (lowercase letters, numbers and hyphens only). It cannot be repeated.',
    ),
    position: 'sidebar',
  },
  hooks: { beforeDuplicate: [() => null] },
  index: true,
  label: t('Enlace (slug)', 'Link (slug)'),
  unique: true,
  validate: (valor: string | null | undefined) =>
    !valor || formatoSlug.test(valor)
      ? true
      : 'Usa solo minúsculas, números y guiones. / Use only lowercase letters, numbers and hyphens.',
})

/**
 * Genera el slug a partir del nombre en español cuando está vacío, quita acentos, lo vuelve único
 * (agrega -2, -3... si fue generado) y rechaza uno escrito a mano que ya esté en uso.
 * Revisa también los documentos en la papelera, porque la base de datos los cuenta como existentes.
 */
export const hookSlug =
  (campoOrigen: string, localizado: boolean): CollectionBeforeValidateHook =>
  async ({ collection, data, originalDoc, req }) => {
    if (!data) return data
    const { payload } = req
    const coleccion = collection.slug as CollectionSlug
    const id = originalDoc?.id as number | string | undefined

    let escrito: string | undefined
    if (typeof data.slug === 'string') escrito = data.slug.trim()
    else if (data.slug === undefined || data.slug === null) escrito = originalDoc?.slug ?? ''
    let base = escrito ? aSlug(escrito) : ''
    const manual = Boolean(base)

    if (!base) {
      let origen: unknown = (data as Record<string, unknown>)[campoOrigen]
      if (origen && typeof origen === 'object') origen = (origen as Record<string, unknown>).es
      if (localizado && req.locale && req.locale !== 'es' && req.locale !== 'all' && id !== undefined) {
        // El slug se basa siempre en el nombre en español, aunque se esté editando en inglés.
        const enEspanol = await payload.findByID({
          id,
          collection: coleccion,
          depth: 0,
          draft: true,
          fallbackLocale: false,
          locale: 'es',
          overrideAccess: true,
          req,
        })
        origen = (enEspanol as unknown as Record<string, unknown>)[campoOrigen]
      }
      if (typeof origen === 'string') base = aSlug(origen)
    }
    if (!base) return data

    const enUso = async (candidato: string): Promise<boolean> => {
      const { totalDocs } = await payload.count({
        collection: coleccion,
        overrideAccess: true,
        req,
        trash: true,
        where: {
          and: [
            { slug: { equals: candidato } },
            ...(id !== undefined ? [{ id: { not_equals: id } }] : []),
          ],
        },
      })
      return totalDocs > 0
    }

    let slug = base
    if (await enUso(slug)) {
      if (manual) {
        throw new ValidationError(
          {
            collection: collection.slug,
            errors: [
              {
                message:
                  'Ya existe otro elemento con ese enlace. Elige uno distinto. / Another item already uses that link. Choose a different one.',
                path: 'slug',
              },
            ],
            req,
          },
          req.t,
        )
      }
      let n = 2
      while (await enUso(`${base}-${n}`)) n += 1
      slug = `${base}-${n}`
    }
    data.slug = slug
    return data
  }
