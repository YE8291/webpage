import type { CollectionConfig, FieldAccess } from 'payload'

import { borrarMensajes, gestionarMensajes, nadie } from '../access'
import { t } from '../fields/etiquetas'
import { anotarBorrado } from '../hooks/actividad'

export const estadosMensaje = [
  { label: t('Nuevo', 'New'), value: 'nuevo' },
  { label: t('Leído', 'Read'), value: 'leido' },
  { label: t('Atendido', 'Handled'), value: 'atendido' },
] as const

export const tiposMensaje = [
  { label: t('Quiere unirse', 'Wants to join'), value: 'unete' },
  { label: t('Quiere patrocinar', 'Wants to sponsor'), value: 'patrocinio' },
] as const

// Lo que escribió la persona no se puede cambiar después, ni desde el panel ni por la API.
// (El manejador del formulario crea el mensaje con la API local y salta estas reglas.)
const soloLectura = {
  access: { create: nadie as FieldAccess, update: nadie as FieldAccess },
  admin: { readOnly: true },
} as const

/**
 * Mensajes enviados desde los formularios públicos (Únete y Patrocínanos). Se guardan solo aquí:
 * no se envían por correo. El área o nivel elegido se guarda como texto (no como relación), así
 * que borrar un área o un nivel no afecta a los mensajes ni los mensajes impiden borrarlos.
 */
export const Mensajes: CollectionConfig = {
  slug: 'mensajes',
  labels: {
    plural: t('Mensajes', 'Messages'),
    singular: t('Mensaje', 'Message'),
  },
  admin: {
    components: {
      beforeList: ['/components/admin/FiltrosMensajes#FiltrosMensajes'],
    },
    defaultColumns: ['titulo', 'tipo', 'estado', 'idioma', 'createdAt'],
    description: t(
      'Mensajes que llegan de los formularios Únete y Patrocínanos. Aquí cambias su estado y escribes notas internas; lo que envió la persona no se puede editar. El sitio no avisa por correo de estos mensajes: revisa este panel.',
      'Messages from the Join and Sponsor forms. Here you change their status and write internal notes; what the person sent cannot be edited. The site does not email you about these messages: check this panel.',
    ),
    group: t('Mensajes', 'Messages'),
    listSearchableFields: ['titulo', 'nombre', 'correo', 'organizacion'],
    useAsTitle: 'titulo',
  },
  hooks: { afterDelete: [anotarBorrado] },
  access: {
    create: nadie,
    delete: borrarMensajes,
    read: gestionarMensajes,
    update: gestionarMensajes,
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'estado',
      type: 'select',
      admin: { position: 'sidebar' },
      defaultValue: 'nuevo',
      index: true,
      label: t('Estado', 'Status'),
      options: estadosMensaje.map(({ label, value }) => ({ label: { ...label }, value })),
      required: true,
    },
    {
      name: 'notas',
      type: 'textarea',
      admin: {
        description: t(
          'Notas internas del equipo. No se muestran en el sitio.',
          'Internal team notes. They are not shown on the site.',
        ),
        position: 'sidebar',
      },
      label: t('Notas internas', 'Internal notes'),
      maxLength: 5000,
    },
    {
      name: 'titulo',
      type: 'text',
      ...soloLectura,
      label: t('Resumen', 'Summary'),
    },
    {
      name: 'tipo',
      type: 'select',
      ...soloLectura,
      index: true,
      label: t('Tipo', 'Type'),
      options: tiposMensaje.map(({ label, value }) => ({ label: { ...label }, value })),
      required: true,
    },
    {
      name: 'nombre',
      type: 'text',
      ...soloLectura,
      admin: {
        ...soloLectura.admin,
        description: t(
          'En patrocinio, la persona de contacto.',
          'For sponsorship, the contact person.',
        ),
      },
      label: t('Nombre', 'Name'),
      required: true,
    },
    {
      name: 'correo',
      type: 'email',
      ...soloLectura,
      label: t('Correo electrónico', 'Email'),
      required: true,
    },
    {
      name: 'organizacion',
      type: 'text',
      ...soloLectura,
      admin: {
        ...soloLectura.admin,
        condition: (data) => data?.tipo === 'patrocinio',
      },
      label: t('Empresa u organización', 'Company or organisation'),
    },
    {
      name: 'interes',
      type: 'text',
      ...soloLectura,
      admin: {
        ...soloLectura.admin,
        description: t(
          'Área (Únete) o nivel de patrocinio, con el nombre que tenía al enviarse. Vacío si la persona no eligió.',
          'Area (Join) or sponsorship level, with the name it had when sent. Empty if the person did not choose.',
        ),
      },
      label: t('Área o nivel de interés', 'Area or level of interest'),
    },
    {
      name: 'mensaje',
      type: 'textarea',
      ...soloLectura,
      label: t('Mensaje', 'Message'),
      required: true,
    },
    {
      name: 'idioma',
      type: 'select',
      ...soloLectura,
      label: t('Idioma de la página', 'Page language'),
      options: [
        { label: 'Español', value: 'es' },
        { label: 'English', value: 'en' },
      ],
      required: true,
    },
    {
      // Huella (SHA-256) de la marca única del formulario: evita guardar dos veces un mismo envío
      // (doble clic, recarga). No es un dato personal y nadie la lee por la API ni en el panel.
      name: 'huellaEnvio',
      type: 'text',
      access: { create: nadie as FieldAccess, read: nadie as FieldAccess, update: nadie as FieldAccess },
      admin: { hidden: true },
      index: true,
      unique: true,
    },
  ],
}
