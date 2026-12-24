import type { CollectionConfig } from 'payload'

import { esAdmin, nadie } from '../access'
import { t } from '../fields/etiquetas'
import { eventos } from '../lib/actividad'

const soloAdmin = ({ req: { user } }: { req: { user: Parameters<typeof esAdmin>[0] } }) => esAdmin(user)

/**
 * Registro de actividad del panel. Solo lo leen los administradores; nadie lo crea, edita ni borra
 * por el panel o la API: lo escribe el servidor (src/lib/actividad.ts) y lo purga a los 180 días.
 */
export const RegistroActividad: CollectionConfig = {
  slug: 'registro-actividad',
  labels: {
    plural: t('Registro de actividad', 'Activity log'),
    singular: t('Registro', 'Log entry'),
  },
  admin: {
    components: { beforeListTable: ['/components/admin/ResumenDePrueba#ResumenDePrueba'] },
    defaultColumns: ['createdAt', 'evento', 'persona', 'detalle', 'metodo', 'ip', 'navegador'],
    description: t(
      'Quién entró, quién falló al entrar y quién publicó, borró o cambió usuarios. Se conserva 180 días. No se puede editar ni borrar.',
      'Who signed in, who failed to, and who published, deleted or changed users. Kept for 180 days. It cannot be edited or deleted.',
    ),
    group: t('Configuración', 'Settings'),
    hidden: ({ user }) => !esAdmin(user as never),
    listSearchableFields: ['persona', 'detalle', 'ip'],
    useAsTitle: 'persona',
  },
  access: {
    create: nadie,
    delete: nadie,
    read: soloAdmin,
    update: nadie,
  },
  defaultSort: '-createdAt',
  disableDuplicate: true,
  lockDocuments: false,
  fields: [
    {
      name: 'evento',
      type: 'select',
      index: true,
      label: t('Qué pasó', 'What happened'),
      options: eventos.map(({ label, value }) => ({ label: { ...label }, value })),
      required: true,
    },
    { name: 'persona', type: 'text', label: t('Quién', 'Who') },
    { name: 'usuario', type: 'relationship', index: true, label: t('Cuenta', 'Account'), relationTo: 'users' },
    { name: 'detalle', type: 'text', label: t('Detalle', 'Detail') },
    {
      name: 'metodo',
      type: 'select',
      label: t('Método', 'Method'),
      options: [
        { label: t('Contraseña', 'Password'), value: 'contrasena' },
        { label: 'Google', value: 'google' },
      ],
    },
    { name: 'ip', type: 'text', label: 'IP' },
    { name: 'navegador', type: 'text', label: t('Navegador', 'Browser') },
    { name: 'sistema', type: 'text', label: t('Sistema', 'System') },
  ],
  endpoints: [
    {
      // Envía el resumen de la última semana solo a quien lo pide.
      handler: async (req) => {
        if (!esAdmin(req.user)) return Response.json({ message: 'No autorizado.' }, { status: 403 })
        const { enviarResumenDePrueba } = await import('../lib/resumen')
        const resultado = await enviarResumenDePrueba(req.payload, String(req.user!.email))
        return Response.json({ resultado }, { status: resultado === 'enviado' ? 200 : 503 })
      },
      method: 'post',
      path: '/resumen-de-prueba',
    },
  ],
}
