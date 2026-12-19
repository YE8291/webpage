import { postgresAdapter } from '@payloadcms/db-postgres'
import { en } from '@payloadcms/translations/languages/en'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { env, useSecureCookies } from './env'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Payload valida la cookie de sesión con Origin o Sec-Fetch-Site, pero los navegadores no envían
// Sec-Fetch-Site por HTTP hacia una IP y el inicio de sesión se repetiría sin fin. Por eso la lista
// de orígenes (y serverURL, que Payload le agrega) solo se usa con HTTPS. Con HTTP queda SameSite=Lax.
const origenes = useSecureCookies ? [env.serverURL] : []

export default buildConfig({
  admin: {
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - Yellow Experience 8291' },
    user: Users.slug,
  },
  collections: [Users],
  cors: origenes,
  csrf: origenes,
  db: postgresAdapter({
    pool: { connectionString: env.databaseURL },
    push: false,
  }),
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
  serverURL: useSecureCookies ? env.serverURL : '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
