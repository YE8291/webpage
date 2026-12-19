// Que los borradores y las herramientas apagadas no sean públicos, y que el mapa del sitio solo
// liste lo publicado.

import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'

import type { Payload } from 'payload'

import { rutasPublicas } from '../src/lib/seo'
import { cerrar, crearUsuarios, iniciar, prefijo } from './entorno'

let payload: Payload
let division: number
let colab: Awaited<ReturnType<typeof crearUsuarios>>['colaborador']

const crearArea = (nombre: string, extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'areas',
    data: { division, nombre: `${prefijo} ${nombre}`, resumen: 'Resumen', slug: `${prefijo}-${nombre}`, ...extra } as never,
    overrideAccess: true,
  })

before(async () => {
  payload = await iniciar()
  colab = (await crearUsuarios(payload)).colaborador
  division = (await payload.create({ collection: 'divisiones', data: { nombre: `${prefijo} división` } as never, overrideAccess: true })).id
})

after(async () => {
  await payload.updateGlobal({
    data: { mostrarHerramientas: false, nombreEquipo: 'Equipo de prueba', numeroEquipo: 1 },
    overrideAccess: true,
    slug: 'configuracion',
  })
  await payload.delete({ collection: 'herramientas', overrideAccess: true, trash: true, where: { nombre: { like: prefijo } } })
  await cerrar(payload)
})

describe('los borradores no son públicos', () => {
  it('un borrador no aparece al público, por lista ni por id', async () => {
    const borrador = await crearArea('borrador', { _status: 'draft' })
    const publicada = await crearArea('publicada', { _status: 'published' })
    const lista = await payload.find({ collection: 'areas', overrideAccess: false, where: { nombre: { like: prefijo } } })
    assert.deepEqual(lista.docs.map((d) => d.id), [publicada.id])
    await assert.rejects(payload.findByID({ collection: 'areas', id: borrador.id, overrideAccess: false }))
    // Ni siquiera pidiendo borradores.
    const conBorradores = await payload.find({ collection: 'areas', draft: true, overrideAccess: false, where: { nombre: { like: prefijo } } })
    assert.deepEqual(conBorradores.docs.map((d) => d.id), [publicada.id])
  })

  it('un colaborador no puede publicar: lo que guarda queda en borrador', async () => {
    const a = await payload.create({
      collection: 'areas',
      data: { _status: 'published', division, nombre: `${prefijo} del colaborador`, resumen: 'R' } as never,
      overrideAccess: false,
      user: colab,
    })
    assert.equal(a._status, 'draft')
    const publico = await payload.find({ collection: 'areas', overrideAccess: false, where: { id: { equals: a.id } } })
    assert.equal(publico.docs.length, 0)
  })

  it('las áreas en la papelera no son públicas', async () => {
    const a = await crearArea('papelera', { _status: 'published' })
    await payload.update({ collection: 'areas', data: { deletedAt: new Date().toISOString() } as never, id: a.id, overrideAccess: true })
    const lista = await payload.find({ collection: 'areas', overrideAccess: false, where: { id: { equals: a.id } } })
    assert.equal(lista.docs.length, 0)
  })
})

describe('herramientas y mapa del sitio', () => {
  it('con el interruptor apagado las herramientas no son públicas ni salen en el mapa', async () => {
    await payload.updateGlobal({
      data: { mostrarHerramientas: false, nombreEquipo: 'Equipo de prueba', numeroEquipo: 1 },
      overrideAccess: true,
      slug: 'configuracion',
    })
    await payload.create({
      collection: 'herramientas',
      data: { _status: 'published', descripcion: 'x', nombre: `${prefijo} herramienta` } as never,
      overrideAccess: true,
    })
    const publicas = await payload.find({ collection: 'herramientas', overrideAccess: false })
    assert.equal(publicas.docs.length, 0)
    const rutas = (await rutasPublicas(payload)).map((r) => r.ruta)
    assert.ok(!rutas.includes('/herramientas'))
  })

  it('con el interruptor encendido aparece en el mapa', async () => {
    await payload.updateGlobal({ data: { mostrarHerramientas: true }, overrideAccess: true, slug: 'configuracion' })
    const rutas = (await rutasPublicas(payload)).map((r) => r.ruta)
    assert.ok(rutas.includes('/herramientas'))
  })

  it('el mapa lista lo publicado, no los borradores ni la papelera', async () => {
    const rutas = (await rutasPublicas(payload)).map((r) => r.ruta)
    assert.ok(rutas.includes(`/areas/${prefijo}-publicada`))
    assert.ok(!rutas.includes(`/areas/${prefijo}-borrador`))
    assert.ok(!rutas.includes(`/areas/${prefijo}-papelera`))
    for (const fija of ['', '/unete', '/patrocinanos', '/privacidad', '/areas', '/actividades', '/patrocinadores', '/robots']) {
      assert.ok(rutas.includes(fija), fija)
    }
    assert.ok(rutas.every((r) => !r.startsWith('/admin') && !r.startsWith('/vista-previa')))
  })
})
