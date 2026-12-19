import type { ServerProps } from 'payload'

import { esAdminOEditor } from '../../access'

/** Sobre la lista de mensajes: atajos para ver solo los nuevos (la lista ya viene del más reciente al más antiguo). */
export async function FiltrosMensajes({ payload, user }: ServerProps) {
  if (!esAdminOEditor(user ?? null)) return null
  const base = `${payload.config.routes.admin}/collections/mensajes`
  const enlaces = [
    { href: `${base}?where[estado][equals]=nuevo`, texto: 'Solo nuevos / New only' },
    { href: `${base}?where[estado][equals]=leido`, texto: 'Leídos / Read' },
    { href: `${base}?where[estado][equals]=atendido`, texto: 'Atendidos / Handled' },
    { href: base, texto: 'Todos / All' },
  ]
  return (
    <nav aria-label="Filtros / Filters" className="mensajes-filtros">
      {enlaces.map((e) => (
        <a href={e.href} key={e.href}>
          {e.texto}
        </a>
      ))}
    </nav>
  )
}
