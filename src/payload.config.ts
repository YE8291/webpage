import { postgresAdapter } from '@payloadcms/db-postgres'
import { en } from '@payloadcms/translations/languages/en'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Actividades } from './collections/Actividades'
import { Areas } from './collections/Areas'
import { Dispositivos } from './collections/Dispositivos'
import { Divisiones } from './collections/Divisiones'
import { Herramientas } from './collections/Herramientas'
import { Media, tamanoMaximoBytes } from './collections/Media'
import { Mensajes } from './collections/Mensajes'
import { NivelesPatrocinio } from './collections/NivelesPatrocinio'
import { Patrocinadores } from './collections/Patrocinadores'
import { RegistroActividad } from './collections/RegistroActividad'
import { Robots } from './collections/Robots'
import { Temporadas } from './collections/Temporadas'
import { Users } from './collections/Users'
import { env, useSecureCookies } from './env'
import { editorTexto } from './fields/textoEnriquecido'
import { Configuracion } from './globals/Configuracion'
import { EstadoTareas } from './globals/EstadoTareas'
import { Inicio } from './globals/Inicio'
import { adaptadorCorreo } from './lib/correo'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Payload valida la cookie de sesión con Origin o Sec-Fetch-Site, pero los navegadores no envían
// Sec-Fetch-Site por HTTP hacia una IP y el inicio de sesión se repetiría sin fin. Por eso la lista
// de orígenes (y serverURL, que Payload le agrega) solo se usa con HTTPS. Con HTTP queda SameSite=Lax.
const origenes = useSecureCookies ? [env.serverURL] : []

export default buildConfig({
  admin: {
    // Sin Gravatar: así el navegador no envía nada de las cuentas a un tercero.
    avatar: 'default',
    components: {
      afterLogin: ['/components/admin/EntrarConGoogle#EntrarConGoogle'],
      beforeDashboard: [
        '/components/admin/PendientesRevision#PendientesRevision',
        '/components/admin/MensajesNuevos#MensajesNuevos',
      ],
    },
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - Golden Yellow Experience 8291' },
    user: Users.slug,
  },
  collections: [
    Users,
    Media,
    Divisiones,
    Areas,
    Actividades,
    NivelesPatrocinio,
    Patrocinadores,
    Temporadas,
    Robots,
    Herramientas,
    Mensajes,
    RegistroActividad,
    Dispositivos,
  ],
  cors: origenes,
  csrf: origenes,
  editor: editorTexto,
  email: adaptadorCorreo(env.smtp),
  db: postgresAdapter({
    pool: { connectionString: env.databaseURL },
    push: false,
  }),
  globals: [Inicio, Configuracion, EstadoTareas],
  graphQL: { disable: true },
  i18n: {
    fallbackLanguage: 'es',
    supportedLanguages: { en, es },
  },
  localization: {
    defaultLocale: 'es',
    fallback: true,
    locales: [
      { code: 'es', label: 'Español' },
      { code: 'en', label: 'English' },
    ],
  },
  secret: env.payloadSecret,
  sharp,
  serverURL: useSecureCookies ? env.serverURL : '',
  upload: { limits: { fileSize: tamanoMaximoBytes } },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
