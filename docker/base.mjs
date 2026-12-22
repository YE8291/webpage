// Comprobaciones de la base de datos al arrancar el contenedor.
//   esperar:   espera hasta que PostgreSQL acepte conexiones (tras encender el servidor, Docker
//              puede iniciar los contenedores sin respetar el orden de docker-compose).
//   verificar: falla si alguna migración del código no está registrada en la base.
import { readdirSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'

// "pg" es dependencia del adaptador de Payload, no del proyecto: se resuelve desde él.
const raiz = new URL('..', import.meta.url).pathname
const adaptador = realpathSync(`${raiz}node_modules/@payloadcms/db-postgres`)
const { Client } = createRequire(`${adaptador}/package.json`)('pg')

async function conectar() {
  const cliente = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 })
  await cliente.connect()
  return cliente
}

if (process.argv[2] === 'esperar') {
  for (let intento = 1; ; intento++) {
    try {
      await (await conectar()).end()
      break
    } catch (error) {
      if (intento >= 30) {
        console.error(`[entrada] ERROR: no se pudo conectar a la base de datos: ${error.message}`)
        process.exit(1)
      }
      console.log('[entrada] Esperando a la base de datos...')
      await new Promise((r) => setTimeout(r, 2000))
    }
  }
} else {
  const esperadas = readdirSync(`${raiz}src/migrations`)
    .filter((f) => /^\d{8}_\d{6}.*\.ts$/.test(f))
    .map((f) => f.replace(/\.ts$/, ''))
  const cliente = await conectar()
  const { rows } = await cliente.query('select name from payload_migrations')
  await cliente.end()
  const aplicadas = new Set(rows.map((r) => r.name))
  const faltan = esperadas.filter((n) => !aplicadas.has(n))
  if (faltan.length) {
    console.error(`[entrada] ERROR: migraciones sin aplicar: ${faltan.join(', ')}. El sitio NO se va a servir.`)
    process.exit(1)
  }
  console.log(`[entrada] Migraciones al día (${esperadas.length}).`)
}
