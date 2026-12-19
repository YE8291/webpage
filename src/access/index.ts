import type { Access, PayloadRequest, Where } from 'payload'

export const isAdmin = ({ req }: { req: PayloadRequest }): boolean => req.user?.rol === 'admin'

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.rol === 'admin') return true
  return { id: { equals: user.id } }
}

// ---------------------------------------------------------------------------------------------
// Contenido (fase 2)
// ---------------------------------------------------------------------------------------------

type UsuarioPanel = PayloadRequest['user']

export const esAdmin = (user: UsuarioPanel): boolean =>
  user?.collection === 'users' && user.rol === 'admin'

export const esEditor = (user: UsuarioPanel): boolean =>
  user?.collection === 'users' && user.rol === 'editor'

export const esColaborador = (user: UsuarioPanel): boolean =>
  user?.collection === 'users' && user.rol === 'colaborador'

/** Administrador o editor: pueden publicar y gestionar todo el contenido. */
export const esAdminOEditor = (user: UsuarioPanel): boolean => esAdmin(user) || esEditor(user)

/** Cualquier persona con cuenta y rol conocido del panel. */
export const esPersonal = (user: UsuarioPanel): boolean =>
  esAdmin(user) || esEditor(user) || esColaborador(user)

const sinPapelera: Where = { deletedAt: { exists: false } }

export const isAdminOrEditor: Access = ({ req: { user } }) => esAdminOEditor(user)

/** Solo administradores y editores escriben; los colaboradores solo leen (divisiones, niveles). */
export const isStaff: Access = ({ req: { user } }) => esPersonal(user)

/**
 * Lectura de contenido con borradores y papelera.
 * - Visitantes: solo lo publicado y fuera de la papelera.
 * - Colaboradores: todo lo que no esté en la papelera.
 * - Administradores y editores: todo (incluida la papelera).
 * El filtro de papelera aplica también con ?trash=true; el de estado, también con ?draft=true
 * (Payload lo traduce a "version._status" al leer versiones).
 */
export const leerContenido: Access = ({ req: { user } }) => {
  if (esAdminOEditor(user)) return true
  if (esColaborador(user)) return sinPapelera
  return { and: [{ _status: { equals: 'published' } }, sinPapelera] }
}

/** Historial de versiones: solo personal del panel. Los visitantes nunca lo ven. */
export const leerVersiones: Access = ({ req: { user } }) => esPersonal(user)

/**
 * Crear contenido con borradores: cualquier persona del personal, pero un colaborador nunca
 * puede crear algo ya publicado.
 */
export const crearContenido: Access = ({ data, req: { user } }) => {
  if (esAdminOEditor(user)) return true
  if (esColaborador(user)) return data?._status !== 'published'
  return false
}

/**
 * Editar contenido con borradores. Un colaborador solo puede guardar borradores (los ganchos de
 * src/hooks/soloBorrador.ts fuerzan esto en cada operación) y nunca toca documentos en la papelera.
 * El panel usa esta misma función (con _status: 'published') para mostrar u ocultar "Publicar".
 */
export const editarContenido: Access = ({ data, req: { user } }) => {
  if (esAdminOEditor(user)) return true
  if (esColaborador(user)) {
    if (data?._status === 'published') return false
    return sinPapelera
  }
  return false
}

/**
 * Enviar a la papelera o eliminar.
 * - Mover a la papelera es una actualización con deletedAt; la pueden hacer editores y admins.
 * - La eliminación definitiva (sin deletedAt en data) es solo de administradores.
 */
export const eliminarContenido: Access = ({ data, req: { user } }) => {
  if (esAdmin(user)) return true
  if (esEditor(user)) return Boolean(data?.deletedAt)
  return false
}

/** Igual que editarContenido, para globales (no tienen papelera). */
export const editarGlobal: Access = ({ data, req: { user } }) => {
  if (esAdminOEditor(user)) return true
  if (esColaborador(user)) return data?._status !== 'published'
  return false
}

// ---------------------------------------------------------------------------------------------
// Mensajes de los formularios (fase 4)
// ---------------------------------------------------------------------------------------------

/** Mensajes: solo administradores y editores los leen y cambian su estado y notas. */
export const gestionarMensajes: Access = ({ req: { user } }) => esAdminOEditor(user)

/** Solo un administrador borra mensajes. */
export const borrarMensajes: Access = ({ req: { user } }) => esAdmin(user)

/** Nadie crea mensajes por la API ni desde el panel: solo el manejador del formulario en el servidor. */
export const nadie: Access = () => false
