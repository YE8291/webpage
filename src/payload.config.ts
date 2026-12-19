import { postgresAdapter } from '@payloadcms/db-postgres'
import { en } from '@payloadcms/translations/languages/en'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { env } from './env'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - Yellow Experience 8291' },
    user: Users.slug,
  },
  collections: [Users],
  cors: [env.serverURL],
  csrf: [env.serverURL],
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
  serverURL: env.serverURL,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
