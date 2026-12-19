// Permisos de la colección Mensajes, incluida la API REST real (con las mismas funciones que usa
// el sitio), y el flujo completo del envío de un formulario contra la base de pruebas.

import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'

import type { Payload } from 'payload'

import { crearLimitadores, crearToken, tiempoMinimoMs } from '../src/lib/antispam'
import { procesarEnvio } from '../src/lib/envios'
import { campoTrampa } from '../src/lib/formularios'
import { cerrar, crearUsuarios, iniciar, prefijo } from './entorno'

type Rest = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) => Promise<Response>

let payload: Payload
let tokens: Record<'admin' | 'editor' | 'colaborador', string>
let get: Rest
let post: Rest
let patch: Rest
let del: Rest
const secreto = () => process.env.PAYLOAD_SECRET as string
const base = 'http://127.0.0.1:3104'

const llamar = (metodo: Rest, ruta: string, opciones: { cuerpo?: unknown; token?: string } = {}) => {
  const url = new URL(`${base}/api/${ruta}`)
  return metodo(
    new Request(url, {
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
      headers: {
        'content-type': 'application/json',
        ...(opciones.token ? { authorization: `JWT ${opciones.token}` } : {}),
      },
      method: metodo === get ? 'GET' : metodo === post ? 'POST' : metodo === patch ? 'PATCH' : 'DELETE',
    }),
    { params: Promise.resolve({ slug: ruta.split('?')[0]?.split('/') ?? [] }) },
  )
}

const mensajeDePrueba = (extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'mensajes',
    data: {
      correo: `${prefijo}@ejemplo.test`,
      idioma: 'es',
      mensaje: 'Mensaje de prueba automática.',
      nombre: 'Prueba',
      tipo: 'unete',
      titulo: 'Únete · Prueba',
      ...extra,
    } as never,
    overrideAccess: true,
  })

before(async () => {
  payload = await iniciar()
  const usuarios = await crearUsuarios(payload)
  tokens = { admin: '', colaborador: '', editor: '' }
  for (const rol of ['admin', 'editor', 'colaborador'] as const) {
    const r = await payload.login({
      collection: 'users',
      data: { email: usuarios[rol].email, password: 'Clave-de-prueba-123' },
    })
    tokens[rol] = r.token as string
  }
  const { default: config } = await import('../src/payload.config')
  const rutas = await import('@payloadcms/next/routes')
  get = rutas.REST_GET(config) as Rest
  post = rutas.REST_POST(config) as Rest
  patch = rutas.REST_PATCH(config) as Rest
  del = rutas.REST_DELETE(config) as Rest
})

after(async () => {
  await cerrar(payload)
})

describe('permisos de Mensajes por la API REST', () => {
  it('el público y el colaborador no leen nada', async () => {
    const m = await mensajeDePrueba()
    for (const token of [undefined, tokens.colaborador]) {
      assert.equal((await llamar(get, 'mensajes', { token })).status, 403)
      assert.equal((await llamar(get, `mensajes/${m.id}`, { token })).status, 403)
      assert.equal((await llamar(get, 'mensajes/count', { token })).status, 403)
    }
  })

  it('administrador y editor leen', async () => {
    const m = await mensajeDePrueba()
    for (const token of [tokens.admin, tokens.editor]) {
      const r = await llamar(get, `mensajes/${m.id}`, { token })
      assert.equal(r.status, 200)
      const cuerpo = (await r.json()) as Record<string, unknown>
      assert.equal(cuerpo.nombre, 'Prueba')
      // La huella interna nunca sale por la API.
      assert.equal('huellaEnvio' in cuerpo, false)
    }
  })

  it('nadie crea mensajes por REST, ni siquiera el administrador', async () => {
    const cuerpo = { correo: 'a@b.co', idioma: 'es', mensaje: 'x'.repeat(20), nombre: 'A', tipo: 'unete' }
    for (const token of [undefined, tokens.colaborador, tokens.editor, tokens.admin]) {
      const r = await llamar(post, 'mensajes', { cuerpo, token })
      assert.equal(r.status, 403, `token ${token ? 'con sesión' : 'sin sesión'}`)
    }
  })

  it('editor y administrador cambian estado y notas, pero no lo que envió la persona', async () => {
    for (const rol of ['editor', 'admin'] as const) {
      const m = await mensajeDePrueba()
      const r = await llamar(patch, `mensajes/${m.id}`, {
        cuerpo: { estado: 'atendido', mensaje: 'ALTERADO', nombre: 'ALTERADO', notas: 'Llamé por correo' },
        token: tokens[rol],
      })
      assert.equal(r.status, 200, `${rol}: ${await r.clone().text()}`)
      const final = await payload.findByID({ collection: 'mensajes', id: m.id, overrideAccess: true })
      assert.equal(final.estado, 'atendido')
      assert.equal(final.notas, 'Llamé por correo')
      assert.equal(final.nombre, 'Prueba')
      assert.equal(final.mensaje, 'Mensaje de prueba automática.')
    }
  })

  it('el colaborador y el público no modifican', async () => {
    const m = await mensajeDePrueba()
    for (const token of [undefined, tokens.colaborador]) {
      const r = await llamar(patch, `mensajes/${m.id}`, { cuerpo: { estado: 'leido' }, token })
      assert.equal(r.status, 403)
    }
    const final = await payload.findByID({ collection: 'mensajes', id: m.id, overrideAccess: true })
    assert.equal(final.estado, 'nuevo')
  })

  it('solo el administrador borra', async () => {
    const m = await mensajeDePrueba()
    for (const token of [undefined, tokens.colaborador, tokens.editor]) {
      assert.equal((await llamar(del, `mensajes/${m.id}`, { token })).status, 403)
    }
    assert.equal((await payload.count({ collection: 'mensajes', overrideAccess: true, where: { id: { equals: m.id } } })).totalDocs, 1)
    assert.equal((await llamar(del, `mensajes/${m.id}`, { token: tokens.admin })).status, 200)
  })

  it('los permisos también valen con la API local sin saltarse el control de acceso', async () => {
    const usuarios = await payload.find({ collection: 'users', overrideAccess: true, where: { email: { like: prefijo } } })
    const colab = usuarios.docs.find((u) => u.rol === 'colaborador')
    await assert.rejects(payload.find({ collection: 'mensajes', overrideAccess: false, user: colab }))
    await assert.rejects(payload.find({ collection: 'mensajes', overrideAccess: false }))
  })
})

describe('envío de formularios', () => {
  let division: number
  let area: number
  const limitadores = crearLimitadores()
  const t0 = Date.now()
  let n = 0
  let ipN = 0

  before(async () => {
    const d = await payload.create({
      collection: 'divisiones',
      data: { nombre: `${prefijo} división` } as never,
      overrideAccess: true,
    })
    division = d.id
    const a = await payload.create({
      collection: 'areas',
      data: {
        _status: 'published',
        division,
        nombre: `${prefijo} área`,
        resumen: 'Resumen',
        slug: `${prefijo}-area`,
      } as never,
      overrideAccess: true,
    })
    area = a.id
  })

  const enviar = (campos: Record<string, unknown>, extra: { ip?: string | null; ms?: number } = {}) => {
    const hora = t0 - tiempoMinimoMs - 1000
    return procesarEnvio({
      ahora: t0 + (extra.ms ?? 0),
      campos: {
        correo: `${prefijo}-${++n}@ejemplo.test`,
        idioma: 'es',
        interes: String(area),
        mensaje: 'Quiero unirme al equipo de robótica.',
        nombre: 'Ana',
        privacidad: 'on',
        token: crearToken('unete', secreto(), hora),
        ...campos,
      },
      idioma: 'es',
      // Cada envío usa una IP distinta salvo que la prueba indique otra, para no chocar con el límite.
      ip: extra.ip === undefined ? `203.0.113.${(++ipN % 250) + 1}` : extra.ip,
      limitadores,
      payload,
      secreto: secreto(),
      tipo: 'unete',
      tokenNuevo: () => 'nuevo',
    })
  }
  const cuantos = async (correo: string) =>
    (await payload.count({ collection: 'mensajes', overrideAccess: true, where: { correo: { equals: correo } } })).totalDocs

  it('guarda un mensaje válido con el nombre del área', async () => {
    const correo = `${prefijo}-ok@ejemplo.test`
    const r = await enviar({ correo })
    assert.equal(r.estado, 'exito')
    const guardado = await payload.find({ collection: 'mensajes', overrideAccess: true, where: { correo: { equals: correo } } })
    assert.equal(guardado.docs.length, 1)
    assert.equal(guardado.docs[0]?.interes, `${prefijo} área`)
    assert.equal(guardado.docs[0]?.estado, 'nuevo')
    assert.equal(guardado.docs[0]?.tipo, 'unete')
  })

  it('el mismo envío repetido (doble clic o recarga) no duplica el mensaje', async () => {
    const correo = `${prefijo}-doble@ejemplo.test`
    const token = crearToken('unete', secreto(), t0 - 10_000)
    const a = await enviar({ correo, token })
    const b = await enviar({ correo, token })
    assert.equal(a.estado, 'exito')
    assert.equal(b.estado, 'exito')
    assert.equal(await cuantos(correo), 1)
  })

  it('dos envíos simultáneos con el mismo token guardan uno solo', async () => {
    const correo = `${prefijo}-paralelo@ejemplo.test`
    const token = crearToken('unete', secreto(), t0 - 10_000)
    const r = await Promise.all([enviar({ correo, token }), enviar({ correo, token }), enviar({ correo, token })])
    assert.ok(r.every((x) => x.estado === 'exito'))
    assert.equal(await cuantos(correo), 1)
  })

  it('con errores de validación no guarda, conserva lo escrito y reporta por campo', async () => {
    const correo = `${prefijo}-error@ejemplo.test`
    const r = await enviar({ correo, mensaje: 'corto', nombre: '' })
    assert.equal(r.estado, 'error')
    assert.equal(r.errores?.nombre, 'obligatorio')
    assert.equal(r.errores?.mensaje, 'corto')
    assert.equal(r.valores?.correo, correo)
    assert.equal(await cuantos(correo), 0)
  })

  it('el campo trampa lleno no guarda nada (y no avisa al robot)', async () => {
    const correo = `${prefijo}-robot@ejemplo.test`
    const r = await enviar({ [campoTrampa]: 'http://spam.example', correo })
    assert.equal(r.estado, 'exito')
    assert.equal(await cuantos(correo), 0)
  })

  it('un envío demasiado rápido o con token falso no guarda nada', async () => {
    const correo = `${prefijo}-rapido@ejemplo.test`
    const rapido = await enviar({ correo, token: crearToken('unete', secreto(), t0 - 500) })
    assert.equal(rapido.general, 'rapido')
    const falso = await enviar({ correo, token: 'x.y.z' })
    assert.equal(falso.general, 'token')
    const viejo = await enviar({ correo, token: crearToken('unete', secreto(), t0 - 3 * 60 * 60 * 1000) })
    assert.equal(viejo.general, 'caducado')
    assert.equal(await cuantos(correo), 0)
  })

  it('rechaza un área que no existe o que está en borrador', async () => {
    const r = await enviar({ interes: '99999' })
    assert.equal(r.errores?.interes, 'opcion')
    const borrador = await payload.create({
      collection: 'areas',
      data: { _status: 'draft', division, nombre: `${prefijo} área secreta`, resumen: 'R', slug: `${prefijo}-borrador` } as never,
      draft: true,
      overrideAccess: true,
    })
    const r2 = await enviar({ interes: String(borrador.id) })
    assert.equal(r2.errores?.interes, 'opcion')
  })

  it('el límite por IP corta los envíos y se libera pasada la ventana', async () => {
    const ip = '198.51.100.77'
    const resultados = []
    for (let i = 0; i < 12; i++) resultados.push((await enviar({ nombre: '' }, { ip })).general)
    assert.equal(resultados.filter((g) => g === 'limite').length, 2)
    const despues = await enviar({ nombre: '' }, { ip, ms: 61 * 60 * 1000 })
    assert.notEqual(despues.general, 'limite')
  })

  it('borrar un área no rompe ni pierde el mensaje, y el mensaje no impide borrarla', async () => {
    const a = await payload.create({
      collection: 'areas',
      data: { _status: 'published', division, nombre: `${prefijo} área efímera`, resumen: 'R', slug: `${prefijo}-efimera` } as never,
      overrideAccess: true,
    })
    const correo = `${prefijo}-efimera@ejemplo.test`
    assert.equal((await enviar({ correo, interes: String(a.id) })).estado, 'exito')
    await payload.delete({ collection: 'areas', id: a.id, overrideAccess: true })
    const m = await payload.find({ collection: 'mensajes', overrideAccess: true, where: { correo: { equals: correo } } })
    assert.equal(m.docs[0]?.interes, `${prefijo} área efímera`)
  })
})
