import type { ServerProps } from 'payload'

import { esAdminOEditor } from '../../access'

/**
 * Aviso en el tablero del panel con el número de mensajes nuevos. Solo lo ve quien puede leer los
 * mensajes (administradores y editores); para los demás no se dibuja nada ni se consulta nada.
 */
export async function MensajesNuevos({ i18n, payload, user }: ServerProps) {
  if (!esAdminOEditor(user ?? null)) return null
  const en = i18n?.language === 'en'
  const { totalDocs } = await payload.count({
    collection: 'mensajes',
    overrideAccess: false,
    user,
    where: { estado: { equals: 'nuevo' } },
  })
  const href = `${payload.config.routes.admin}/collections/mensajes?where[estado][equals]=nuevo`
  const texto =
    totalDocs === 0
      ? en
        ? 'No new messages.'
        : 'No hay mensajes nuevos.'
      : en
        ? `${totalDocs} new message${totalDocs === 1 ? '' : 's'} from the site forms.`
        : `${totalDocs} mensaje${totalDocs === 1 ? '' : 's'} nuevo${totalDocs === 1 ? '' : 's'} de los formularios del sitio.`
  return (
    <div className={`mensajes-aviso${totalDocs > 0 ? ' mensajes-aviso--hay' : ''}`} role="status">
      <strong>{en ? 'Messages' : 'Mensajes'}</strong>
      <span>{texto}</span>
      {totalDocs > 0 ? <a href={href}>{en ? 'Review them' : 'Revisarlos'}</a> : null}
    </div>
  )
}
