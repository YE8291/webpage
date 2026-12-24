import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionConfig,
  PayloadRequest,
} from 'payload'
import { APIError } from 'payload'

import { isAdmin, isAdminOrSelf } from '../access'
import { roles, rolPorDefecto } from '../access/roles'
import { env, useSecureCookies } from '../env'
import { t } from '../fields/etiquetas'
import {
  alEntrar,
  alFallar,
  alSalir,
  anotarBaja,
  anotarCambiosUsuario,
  exigirCuentaActiva,
  olvidarDispositivos,
} from '../hooks/seguridad'
import { escaparHTML, prepararCorreoPayload } from '../lib/correo'

const mensajeAutoEliminar =
  'No puedes eliminar tu propia cuenta. / You cannot delete your own account.'
const mensajeAutoDegradar =
  'No puedes quitarte a ti mismo el rol de administrador. / You cannot remove your own administrator role.'

const mensajeAutoDesactivar =
  'No puedes desactivar tu propia cuenta. / You cannot disable your own account.'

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
  if (data.activo === false && originalDoc?.activo !== false) {
    if (esUsuarioActual(req, originalDoc?.id)) throw new APIError(mensajeAutoDesactivar, 400)
    // Cierra de inmediato todas sus sesiones abiertas.
    data.sessions = []
  }
  // Desvincular Google: la siguiente vez se vincula la cuenta de Google que entre con su correo.
  if (data.desvincularGoogle === true && originalDoc?.googleVinculadoEl) {
    if (!req.user || req.user.rol === 'admin') {
      data.googleSub = null
      data.googleVinculadoEl = null
      req.context.googleDesvinculado = originalDoc.id
    }
  }
  delete data.desvincularGoogle
  return data
}

const beforeDelete: CollectionBeforeDeleteHook = ({ id, req }) => {
  if (esUsuarioActual(req, id)) throw new APIError(mensajeAutoEliminar, 400)
}

// Correo de "olvidé mi contraseña". El enlace se arma con la dirección configurada del sitio y
// nunca con las cabeceras de la petición, que cualquiera puede inventar.
const htmlRecuperacion = async (args?: { req?: PayloadRequest; token?: string }): Promise<string> => {
  const { req, token } = args ?? {}
  if (!req || !token) return ''
  const { admin, routes } = req.payload.config
  const url = `${env.serverURL}${routes.admin}${admin.routes.reset}/${token}`
  const enlace = escaparHTML(url)
  const intro = 'Recibimos una solicitud para cambiar la contraseña de tu cuenta del panel.'
  const pie = 'El enlace vence en una hora. Si no lo pediste, ignora este correo.'
  const html = `<p>${intro}</p>
<p><a href="${enlace}">Elegir una contraseña nueva</a></p>
<p style="word-break:break-all">${enlace}</p>
<p>${pie}</p>`
  const texto = [intro, '', `Elegir una contraseña nueva: ${url}`, '', pie].join('\n')
  prepararCorreoPayload(html, texto, await req.transactionID)
  return html
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    plural: { en: 'Users', es: 'Usuarios' },
    singular: { en: 'User', es: 'Usuario' },
  },
  admin: {
    defaultColumns: ['nombre', 'email', 'rol', 'activo'],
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
    forgotPassword: {
      generateEmailHTML: htmlRecuperacion,
      generateEmailSubject: () => 'Cambia tu contraseña del panel',
    },
    lockTime: 15 * 60 * 1000,
    maxLoginAttempts: 5,
    tokenExpiration: 8 * 60 * 60,
  },
  hooks: {
    afterChange: [anotarCambiosUsuario],
    afterDelete: [anotarBaja],
    afterError: [alFallar],
    afterLogin: [alEntrar],
    afterLogout: [alSalir],
    beforeChange: [beforeChange],
    beforeDelete: [beforeDelete, olvidarDispositivos],
    beforeLogin: [exigirCuentaActiva],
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
    {
      // Cada persona la cambia en su cuenta; un administrador, en cualquiera (ver access.update).
      name: 'notificacionesCorreo',
      type: 'checkbox',
      admin: {
        description: {
          en: 'Emails about content ready for review (administrators and editors) and about what editors publish (administrators).',
          es: 'Correos sobre contenido listo para revisión (administradores y editores) y sobre lo que publican los editores (administradores).',
        },
      },
      defaultValue: true,
      label: { en: 'Receive email notifications', es: 'Recibir notificaciones por correo' },
    },
    {
      name: 'activo',
      type: 'checkbox',
      access: { create: isAdmin, update: isAdmin },
      admin: {
        description: t(
          'Apágala para que la persona no pueda entrar (ni con contraseña ni con Google). Sus sesiones abiertas se cierran al momento. Solo un administrador puede cambiarla, y no en su propia cuenta.',
          'Turn it off so the person cannot sign in (neither with a password nor with Google). Their open sessions end at once. Only an administrator can change it, and not on their own account.',
        ),
      },
      defaultValue: true,
      label: t('Cuenta activa', 'Account enabled'),
    },
    {
      // Identificador de la cuenta de Google vinculada: nadie lo lee ni lo escribe desde fuera.
      name: 'googleSub',
      type: 'text',
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true },
      index: true,
      unique: true,
    },
    {
      name: 'googleVinculadoEl',
      type: 'date',
      access: { create: () => false, update: () => false },
      admin: {
        condition: (data) => Boolean(data?.googleVinculadoEl),
        date: { pickerAppearance: 'dayAndTime' },
        readOnly: true,
      },
      label: t('Google vinculado desde', 'Google linked since'),
    },
    {
      name: 'desvincularGoogle',
      type: 'checkbox',
      access: { create: () => false, update: isAdmin },
      admin: {
        condition: (data, _hermanos, { user }) => Boolean(data?.googleVinculadoEl) && user?.rol === 'admin',
        description: t(
          'Márcala y guarda para olvidar la cuenta de Google vinculada. La próxima vez se vinculará la que entre con este correo.',
          'Tick it and save to forget the linked Google account. The next one that signs in with this email will be linked.',
        ),
      },
      label: t('Desvincular Google', 'Unlink Google'),
      virtual: true,
    },
  ],
}
