import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
  PayloadRequest,
} from 'payload'
import { APIError } from 'payload'

import { isAdmin, isAdminOrSelf } from '../access'
import { roles, rolPorDefecto } from '../access/roles'
import { useSecureCookies } from '../env'

const mensajeAutoEliminar =
  'No puedes eliminar tu propia cuenta. / You cannot delete your own account.'
const mensajeAutoDegradar =
  'No puedes quitarte a ti mismo el rol de administrador. / You cannot remove your own administrator role.'

const esUsuarioActual = (req: PayloadRequest, id: number | string | undefined) =>
  req.user?.collection === 'users' && id !== undefined && String(req.user.id) === String(id)

// La pantalla de "primer usuario" de Payload crea con overrideAccess, así que el rol
// se asigna aquí y no depende de las reglas de acceso.
const beforeChange: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'create') {
    const { totalDocs } = await req.payload.count({ collection: 'users', req })
    if (totalDocs === 0) data.rol = 'admin'
    return data
  }

  if (
    originalDoc?.rol === 'admin' &&
    data.rol &&
    data.rol !== 'admin' &&
    esUsuarioActual(req, originalDoc.id)
  ) {
    throw new APIError(mensajeAutoDegradar, 400)
  }
  return data
}

const beforeDelete: CollectionBeforeDeleteHook = ({ id, req }) => {
  if (esUsuarioActual(req, id)) throw new APIError(mensajeAutoEliminar, 400)
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    plural: { en: 'Users', es: 'Usuarios' },
    singular: { en: 'User', es: 'Usuario' },
  },
  admin: {
    defaultColumns: ['nombre', 'email', 'rol'],
    group: { en: 'Settings', es: 'Configuración' },
    useAsTitle: 'nombre',
  },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: isAdminOrSelf,
    unlock: isAdmin,
    update: isAdminOrSelf,
  },
  auth: {
    cookies: { sameSite: 'Lax', secure: useSecureCookies },
    lockTime: 15 * 60 * 1000,
    maxLoginAttempts: 5,
    tokenExpiration: 8 * 60 * 60,
  },
  hooks: {
    beforeChange: [beforeChange],
    beforeDelete: [beforeDelete],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      label: { en: 'Name', es: 'Nombre' },
      required: true,
    },
    {
      // Con sesiones activas (por defecto) Payload carga el usuario desde la base de datos
      // en cada petición, así que req.user.rol está al día aunque el JWT conserve un rol viejo.
      name: 'rol',
      type: 'select',
      access: { create: isAdmin, update: isAdmin },
      defaultValue: rolPorDefecto,
      label: { en: 'Role', es: 'Rol' },
      options: roles.map(({ label, value }) => ({ label: { ...label }, value })),
      required: true,
      saveToJWT: true,
    },
  ],
}
