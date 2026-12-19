// Permite que Node ejecute las pruebas escritas en TypeScript sin instalar nada más: usa el
// "tsx" que ya trae Payload (el mismo que corre "payload migrate" y "payload run").
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const deLaPayload = createRequire(require.resolve('payload'))
const { register } = await import(pathToFileURL(deLaPayload.resolve('tsx/esm/api')).href)
register()
