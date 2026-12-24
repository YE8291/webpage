import type { CollectionSlug, ServerProps } from 'payload'

import { esAdminOEditor } from '../../access'

const colecciones = ['actividades', 'areas', 'patrocinadores', 'temporadas', 'robots', 'herramientas'] as const
const maximoPorTipo = 5

/** Aviso en el tablero con el contenido que espera revisión. Solo para administradores y editores. */
export async function PendientesRevision({ i18n, payload, user }: ServerProps) {
  if (!esAdminOEditor(user ?? null)) return null
  const en = i18n?.language === 'en'
  const idioma = en ? 'en' : 'es'
  const admin = payload.config.routes.admin
  const etiqueta = (valor: unknown, respaldo: string): string =>
    valor && typeof valor === 'object' ? ((valor as Record<string, string>)[idioma] ?? respaldo) : respaldo

  // draft: true mira la última versión, así que incluye cambios pendientes sobre algo ya publicado.
  const porTipo = await Promise.all(
    colecciones.map(async (slug: CollectionSlug) => {
      const { config } = payload.collections[slug]
      const { docs, totalDocs } = await payload.find({
        collection: slug,
        depth: 0,
        draft: true,
        limit: maximoPorTipo,
        overrideAccess: false,
        sort: '-updatedAt',
        user,
        where: { listoParaRevision: { equals: true } },
      })
      const campo = config.admin.useAsTitle ?? 'id'
      return {
        elementos: docs.map((d) => ({
          href: `${admin}/collections/${slug}/${d.id}`,
          texto: String((d as unknown as Record<string, unknown>)[campo] || (en ? '(untitled)' : '(sin título)')),
          tipo: etiqueta(config.labels.singular, slug),
        })),
        lista: `${admin}/collections/${slug}?where[listoParaRevision][equals]=true`,
        nombre: etiqueta(config.labels.plural, slug),
        total: totalDocs,
      }
    }),
  )
  const inicio = await payload.findGlobal({ depth: 0, draft: true, overrideAccess: false, slug: 'inicio', user })

  const elementos = porTipo.flatMap((t) => t.elementos)
  let total = porTipo.reduce((suma, t) => suma + t.total, 0)
  if (inicio.listoParaRevision) {
    total += 1
    elementos.push({
      href: `${admin}/globals/inicio`,
      texto: en ? 'Home page' : 'Página de inicio',
      tipo: en ? 'Page' : 'Página',
    })
  }
  const resumen =
    total === 0
      ? en
        ? 'Nothing is waiting for review.'
        : 'No hay contenido pendiente de revisión.'
      : en
        ? `${total} item${total === 1 ? '' : 's'} ready for review.`
        : `${total} contenido${total === 1 ? '' : 's'} listo${total === 1 ? '' : 's'} para revisión.`

  return (
    <div className={`mensajes-aviso${total > 0 ? ' mensajes-aviso--hay' : ''}`} role="status">
      <strong>{en ? 'Review' : 'Revisión'}</strong>
      <span>{resumen}</span>
      {total > 0 ? (
        <ul className="pendientes-lista">
          {elementos.map((e) => (
            <li key={e.href}>
              {e.tipo}: <a href={e.href}>{e.texto}</a>
            </li>
          ))}
          {porTipo
            .filter((t) => t.total > t.elementos.length)
            .map((t) => (
              <li key={t.lista}>
                <a href={t.lista}>{en ? `See all ${t.total} in ${t.nombre}` : `Ver los ${t.total} en ${t.nombre}`}</a>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  )
}
