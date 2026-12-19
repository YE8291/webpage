// Las pruebas con base de datos deben negarse a correr contra cualquier base que no sea de pruebas.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { describe, it } from 'node:test'

const probar = (entorno: Record<string, string>) =>
  spawnSync(
    process.execPath,
    ['--import', './test/registrar.mjs', '-e', "import('./test/entorno.ts').then((m) => { m.urlBaseDePrueba(); console.log('PERMITIDA') })"],
    { encoding: 'utf8', env: { ...process.env, ...entorno } },
  )

describe('guardia de la base de pruebas', () => {
  it('se niega si TEST_DATABASE_URL no tiene nombre de pruebas', () => {
    const r = probar({ TEST_DATABASE_URL: 'postgresql://u@127.0.0.1:5432/sitio_real' })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /no parece de pruebas/)
    assert.doesNotMatch(r.stdout, /PERMITIDA/)
  })

  it('se niega si falta TEST_DATABASE_URL, aunque exista DATABASE_URL', () => {
    const r = probar({ DATABASE_URL: 'postgresql://u@127.0.0.1:5432/sitio_test', TEST_DATABASE_URL: '' })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /Falta TEST_DATABASE_URL/)
  })

  it('se niega si apunta a la misma base que DATABASE_URL', () => {
    const url = 'postgresql://u@127.0.0.1:5432/sitio_test'
    const r = probar({ DATABASE_URL: url, TEST_DATABASE_URL: url })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /misma base/)
  })

  it('acepta una base distinta cuyo nombre termina en _test', () => {
    const r = probar({
      DATABASE_URL: 'postgresql://u@127.0.0.1:5432/sitio',
      TEST_DATABASE_URL: 'postgresql://u@127.0.0.1:5432/sitio_test',
    })
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /PERMITIDA/)
  })
})
