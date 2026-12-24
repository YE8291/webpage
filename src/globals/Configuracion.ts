import type { GlobalConfig } from 'payload'

import { esAdmin } from '../access'
import { campoColor } from '../fields/color'
import { t } from '../fields/etiquetas'
import { campoImagen } from '../fields/imagenes'
import { campoTextoEnriquecido } from '../fields/textoEnriquecido'
import { campoURL } from '../fields/url'

export const Configuracion: GlobalConfig = {
  slug: 'configuracion',
  label: t('Configuración del sitio', 'Site settings'),
  admin: {
    description: t(
      'Datos generales del equipo y apariencia del sitio. Solo los administradores pueden cambiarlos. Todo lo que se escribe aquí es información pública.',
      'General team data and site appearance. Only administrators can change them. Everything written here is public information.',
    ),
    group: t('Configuración', 'Settings'),
    hidden: ({ user }) => !esAdmin(user),
  },
  access: {
    // Todos los campos son información pública (nombre, contacto, redes), por eso la lectura es abierta.
    read: () => true,
    update: ({ req: { user } }) => esAdmin(user),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: t('Equipo', 'Team'),
          fields: [
            {
              name: 'nombreEquipo',
              type: 'text',
              label: t('Nombre del equipo', 'Team name'),
              required: true,
            },
            {
              name: 'numeroEquipo',
              type: 'number',
              admin: { description: t('Número FRC del equipo.', 'FRC team number.') },
              label: t('Número del equipo', 'Team number'),
              min: 1,
              required: true,
            },
            {
              name: 'lema',
              type: 'text',
              admin: {
                description: t('Frase corta que representa al equipo.', 'Short phrase that represents the team.'),
              },
              label: t('Lema', 'Motto'),
              localized: true,
            },
            campoImagen({
              descripcion: t(
                'Logotipo oficial del equipo. Si queda vacío, el sitio usa solo el nombre.',
                'Official team logo. If empty, the site uses just the name.',
              ),
              etiqueta: t('Logotipo', 'Logo'),
              name: 'logo',
            }),
            campoImagen({
              descripcion: t(
                'Ícono pequeño que aparece en la pestaña del navegador. Conviene una imagen cuadrada.',
                'Small icon shown in the browser tab. A square image works best.',
              ),
              etiqueta: t('Ícono del sitio (favicon)', 'Site icon (favicon)'),
              name: 'favicon',
            }),
          ],
        },
        {
          label: t('Colores', 'Colours'),
          fields: [
            campoColor({
              defaultValue: '#DCA62A',
              descripcion: t(
                'Color principal de botones y detalles. Formato #RRGGBB.',
                'Main colour for buttons and highlights. Format #RRGGBB.',
              ),
              ejemplo: '#DCA62A',
              etiqueta: t('Color principal', 'Primary colour'),
              name: 'colorPrimario',
            }),
            campoColor({
              defaultValue: '#FFFFFF',
              descripcion: t('Color de fondo de las páginas. Formato #RRGGBB.', 'Page background colour. Format #RRGGBB.'),
              ejemplo: '#FFFFFF',
              etiqueta: t('Color de fondo', 'Background colour'),
              name: 'colorFondo',
            }),
            campoColor({
              defaultValue: '#111111',
              descripcion: t('Color del texto. Formato #RRGGBB.', 'Text colour. Format #RRGGBB.'),
              ejemplo: '#111111',
              etiqueta: t('Color del texto', 'Text colour'),
              name: 'colorTexto',
            }),
          ],
        },
        {
          label: t('Contacto', 'Contact'),
          fields: [
            {
              name: 'email',
              type: 'email',
              label: t('Correo electrónico', 'Email'),
            },
            {
              name: 'direccion',
              type: 'textarea',
              label: t('Dirección', 'Address'),
            },
            campoURL({
              descripcion: t(
                'Enlace de Google Maps (u otro mapa) a la dirección del equipo.',
                'Google Maps (or other map) link to the team address.',
              ),
              etiqueta: t('Enlace del mapa', 'Map link'),
              name: 'mapaURL',
            }),
            {
              name: 'redes',
              type: 'group',
              fields: [
                campoURL({ etiqueta: t('Instagram', 'Instagram'), name: 'instagram' }),
                campoURL({ etiqueta: t('Facebook', 'Facebook'), name: 'facebook' }),
                campoURL({ etiqueta: t('TikTok', 'TikTok'), name: 'tiktok' }),
                campoURL({ etiqueta: t('YouTube', 'YouTube'), name: 'youtube' }),
              ],
              label: t('Redes sociales', 'Social media'),
            },
          ],
        },
        {
          label: t('Privacidad', 'Privacy'),
          fields: [
            campoTextoEnriquecido({
              descripcion: t(
                'Texto de la página /privacidad, que enlazan los formularios Únete y Patrocínanos. Es información pública. Si queda vacío, la página avisa que el aviso aún no está publicado.',
                'Text of the /privacidad page, linked from the Join and Sponsor forms. It is public information. If empty, the page says the notice is not published yet.',
              ),
              etiqueta: t('Aviso de privacidad', 'Privacy notice'),
              name: 'avisoPrivacidad',
            }),
          ],
        },
        {
          label: t('Legal', 'Legal'),
          fields: [
            campoTextoEnriquecido({
              descripcion: t(
                'Texto de la página /terminos. Es información pública. Si queda vacío, la página avisa que aún no está publicado.',
                'Text of the /terminos page. It is public information. If empty, the page says it is not published yet.',
              ),
              etiqueta: t('Términos de uso', 'Terms of use'),
              name: 'terminosUso',
            }),
            campoTextoEnriquecido({
              descripcion: t(
                'Texto de la página /terceros: qué empresas intervienen y qué datos ven.',
                'Text of the /terceros page: which companies are involved and what data they see.',
              ),
              etiqueta: t('Servicios de terceros', 'Third-party services'),
              name: 'serviciosTerceros',
            }),
            campoTextoEnriquecido({
              descripcion: t('Texto de la página /cookies.', 'Text of the /cookies page.'),
              etiqueta: t('Cookies', 'Cookies'),
              name: 'cookies',
            }),
          ],
        },
        {
          label: t('Secciones', 'Sections'),
          fields: [
            {
              name: 'mostrarHerramientas',
              type: 'checkbox',
              admin: {
                description: t(
                  'Activa la sección de Herramientas en el sitio público. Mientras esté apagada, nadie fuera del panel puede ver las herramientas.',
                  'Turns on the Tools section on the public site. While off, nobody outside the panel can see the tools.',
                ),
              },
              defaultValue: false,
              label: t('Mostrar la sección de herramientas', 'Show the tools section'),
            },
          ],
        },
      ],
    },
  ],
}
