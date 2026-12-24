// Avisos por correo al equipo, con un transporte falso: nunca sale nada a la red.

import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, it } from 'node:test'

import type { Payload, SendEmailOptions } from 'payload'

import { olvidarLimites, reloj, ventanaMs } from '../src/lib/avisos'
import { esperarEnvios, usarTransporte } from '../src/lib/correo'
import { leerSMTP } from '../src/lib/smtp'
import { cerrar, crearUsuarios, iniciar, prefijo } from './entorno'

let payload: Payload
let division: number
let u: Awaited<ReturnType<typeof crearUsuarios>>
let enviados: SendEmailOptions[] = []
let n = 0

type Usuario = Awaited<ReturnType<typeof crearUsuarios>>['admin']

const correo = (nombre: string) => `${prefijo}-${nombre}@ejemplo.test`
const falso = async (m: SendEmailOptions) => {
  enviados.push(m)
}
/** Destinatarios de todo lo enviado desde la última limpieza. */
const para = async () => {
  await esperarEnvios()
  return enviados.map((m) => String(m.to)).sort()
}
const limpiarEnvios = async () => {
  await esperarEnvios()
  enviados = []
  olvidarLimites()
}

const nuevaArea = (user: Usuario, data: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'areas',
    data: { division, nombre: `${prefijo} aviso ${++n}`, resumen: 'Resumen', ...data } as never,
    overrideAccess: false,
    user,
  })
const guardar = (user: Usuario, id: number, data: Record<string, unknown>, draft = false) =>
  payload.update({ collection: 'areas', data: data as never, draft, id, overrideAccess: false, user })
const ultimaVersion = (id: number) => payload.findByID({ collection: 'areas', draft: true, id, overrideAccess: true })

before(async () => {
  payload = await iniciar()
  u = await crearUsuarios(payload)
  division = (
    await payload.create({ collection: 'divisiones', data: { nombre: `${prefijo} avisos` } as never, overrideAccess: true })
  ).id
})

beforeEach(async () => {
  await limpiarEnvios()
  usarTransporte(falso)
  reloj.ahora = () => Date.now()
})

after(async () => {
  usarTransporte(null)
  await cerrar(payload)
})

describe('listo para revisión', () => {
  it('avisa a admin y editores, no al colaborador, con título, quién y enlace', async () => {
    const a = await nuevaArea(u.colaborador)
    assert.deepEqual(await para(), [])
    await guardar(u.colaborador, a.id, { listoParaRevision: true })
    assert.deepEqual(await para(), [correo('admin'), correo('editor')])
    const m = enviados[0]!
    assert.equal(m.subject, `Listo para revisión: Área «${a.nombre}»`)
    const enlace = `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/areas/${a.id}`
    for (const cuerpo of [String(m.text), String(m.html)]) {
      assert.ok(cuerpo.includes(enlace))
      assert.ok(cuerpo.includes('colaborador'))
      assert.ok(cuerpo.includes(a.nombre as string))
    }
  })

  it('volver a guardar con la casilla encendida no reenvía', async () => {
    const a = await nuevaArea(u.colaborador, { listoParaRevision: true })
    assert.equal((await para()).length, 2)
    await limpiarEnvios()
    await guardar(u.colaborador, a.id, { resumen: 'Otro' })
    await guardar(u.colaborador, a.id, { listoParaRevision: true })
    assert.deepEqual(await para(), [])
  })

  it('no llega a quien desactivó la preferencia ni a una cuenta bloqueada', async () => {
    await payload.update({ collection: 'users', id: u.editor.id, data: { notificacionesCorreo: false }, overrideAccess: false, user: u.editor })
    await nuevaArea(u.colaborador, { listoParaRevision: true })
    assert.deepEqual(await para(), [correo('admin')])
    await payload.update({ collection: 'users', id: u.editor.id, data: { notificacionesCorreo: true }, overrideAccess: false, user: u.admin })

    await limpiarEnvios()
    await payload.db.updateOne({ collection: 'users', id: u.editor.id, data: { lockUntil: new Date(Date.now() + 60_000).toISOString() } })
    await nuevaArea(u.colaborador, { listoParaRevision: true })
    assert.deepEqual(await para(), [correo('admin')])
    await payload.db.updateOne({ collection: 'users', id: u.editor.id, data: { lockUntil: null } })
  })

  it('un colaborador no puede cambiar la preferencia de otra persona', async () => {
    await assert.rejects(
      payload.update({ collection: 'users', id: u.admin.id, data: { notificacionesCorreo: false }, overrideAccess: false, user: u.colaborador }),
    )
  })

  it('también avisa sobre cambios pendientes de algo ya publicado', async () => {
    const a = await nuevaArea(u.admin, { _status: 'published' })
    await guardar(u.colaborador, a.id, { listoParaRevision: true, resumen: 'Propuesta' })
    assert.deepEqual(await para(), [correo('admin'), correo('editor')])
    const pendientes = await payload.find({ collection: 'areas', draft: true, overrideAccess: false, user: u.editor, where: { listoParaRevision: { equals: true } } })
    assert.ok(pendientes.docs.some((d) => d.id === a.id))
  })

  it('publicar apaga la casilla', async () => {
    for (const quien of [u.editor, u.admin]) {
      const a = await nuevaArea(u.colaborador, { listoParaRevision: true })
      const publicada = await guardar(quien, a.id, { _status: 'published', listoParaRevision: true })
      assert.equal(publicada.listoParaRevision, false)
      assert.equal((await ultimaVersion(a.id)).listoParaRevision, false)
    }
  })

  it('duplicar no copia la casilla ni avisa', async () => {
    const a = await nuevaArea(u.colaborador, { listoParaRevision: true })
    await limpiarEnvios()
    const copia = await payload.duplicate({ collection: 'areas', id: a.id, overrideAccess: false, user: u.colaborador })
    assert.equal(copia.listoParaRevision, false)
    assert.deepEqual(await para(), [])
  })

  it('el público no recibe el campo', async () => {
    const a = await nuevaArea(u.admin, { _status: 'published' })
    const publica = await payload.findByID({ collection: 'areas', id: a.id, overrideAccess: false })
    assert.equal('listoParaRevision' in publica, false)
  })

  it('también funciona en la página de inicio', async () => {
    const actualizar = (user: Usuario, data: Record<string, unknown>) =>
      payload.updateGlobal({ data: data as never, overrideAccess: false, slug: 'inicio', user })
    await actualizar(u.admin, { _status: 'published', heroTitulo: 'Inicio de prueba', listoParaRevision: false })
    assert.deepEqual(await para(), [])
    await actualizar(u.colaborador, { listoParaRevision: true })
    assert.deepEqual(await para(), [correo('admin'), correo('editor')])
    assert.equal(enviados[0]!.subject, 'Listo para revisión: Página «Página de inicio»')
    await limpiarEnvios()
    const publicada = await actualizar(u.editor, { _status: 'published' })
    assert.equal(publicada.listoParaRevision, false)
    assert.deepEqual(await para(), [correo('admin')])
  })
})

describe('publicaciones', () => {
  it('crear publicado, publicar un borrador y cambiar algo publicado por un editor llega solo a admin', async () => {
    await nuevaArea(u.editor, { _status: 'published' })
    assert.deepEqual(await para(), [correo('admin')])
    assert.match(String(enviados[0]!.subject), /^Publicado: Área «/)

    await limpiarEnvios()
    const borrador = await nuevaArea(u.editor)
    await guardar(u.editor, borrador.id, { resumen: 'aún borrador' }, true)
    assert.deepEqual(await para(), [])
    await guardar(u.editor, borrador.id, { _status: 'published' })
    assert.deepEqual(await para(), [correo('admin')])

    await limpiarEnvios()
    await guardar(u.editor, borrador.id, { resumen: 'corrección' })
    assert.deepEqual(await para(), [correo('admin')])
  })

  it('no avisa al guardar un borrador sobre lo publicado, despublicar ni mandar a la papelera', async () => {
    const a = await nuevaArea(u.admin, { _status: 'published' })
    await guardar(u.editor, a.id, { resumen: 'pendiente' }, true)
    await guardar(u.editor, a.id, { _status: 'draft' })
    await guardar(u.admin, a.id, { _status: 'published' })
    await guardar(u.editor, a.id, { deletedAt: new Date().toISOString() })
    assert.deepEqual(await para(), [])
  })

  it('si publica un admin no se envía nada', async () => {
    const a = await nuevaArea(u.admin, { _status: 'published' })
    await guardar(u.admin, a.id, { resumen: 'cambio' })
    const b = await nuevaArea(u.admin)
    await guardar(u.admin, b.id, { _status: 'published' })
    assert.deepEqual(await para(), [])
  })

  it('como máximo un correo por documento y tipo cada 10 minutos', async () => {
    let ahora = 1_000_000
    reloj.ahora = () => ahora
    const a = await nuevaArea(u.editor, { _status: 'published' })
    await guardar(u.editor, a.id, { resumen: '1' })
    ahora += ventanaMs - 1
    await guardar(u.editor, a.id, { resumen: '2' })
    assert.equal((await para()).length, 1)
    // Otro documento y otro tipo de aviso tienen su propio turno.
    await nuevaArea(u.editor, { _status: 'published' })
    await guardar(u.colaborador, a.id, { listoParaRevision: true })
    assert.equal((await para()).length, 4)
    ahora += 1
    await guardar(u.editor, a.id, { _status: 'published', resumen: '3' })
    assert.equal((await para()).length, 5)
  })
})

describe('el correo nunca estorba', () => {
  it('sin SMTP el guardado funciona y no se envía nada', async () => {
    usarTransporte(null)
    const a = await nuevaArea(u.colaborador, { listoParaRevision: true })
    assert.ok(a.id)
    await payload.forgotPassword({ collection: 'users', data: { email: u.editor.email } })
    assert.deepEqual(await para(), [])
  })

  it('un fallo del transporte no rompe el guardado, no registra datos y permite reintentar', async () => {
    const registrado: unknown[] = []
    const original = payload.logger.error
    payload.logger.error = ((x: unknown) => void registrado.push(x)) as typeof original
    try {
      usarTransporte(async (m) => {
        throw Object.assign(new Error(`rechazado ${String(m.to)}`), { code: 'EENVELOPE', responseCode: 550 })
      })
      const a = await nuevaArea(u.editor, { _status: 'published' })
      await esperarEnvios()
      assert.equal(a._status, 'published')
      assert.equal(registrado.length, 1)
      assert.doesNotMatch(JSON.stringify(registrado), /ejemplo\.test|rechazado|prueba-automatica/)
      usarTransporte(falso)
      await guardar(u.editor, a.id, { resumen: 'otra vez' })
      assert.deepEqual(await para(), [correo('admin')])
    } finally {
      payload.logger.error = original
    }
  })

  it('el guardado no espera al servidor de correo', async () => {
    let soltar = () => {}
    const atascado = new Promise<void>((r) => (soltar = r))
    usarTransporte(() => atascado)
    const a = await nuevaArea(u.editor, { _status: 'published' })
    assert.ok(a.id)
    await payload.forgotPassword({ collection: 'users', data: { email: u.colaborador.email } })
    soltar()
    await esperarEnvios()
  })

  it('solo se envía si la transacción se confirma', async () => {
    for (const confirmar of [false, true]) {
      await limpiarEnvios()
      const transactionID = (await payload.db.beginTransaction()) as string
      await payload.create({
        collection: 'areas',
        data: { _status: 'published', division, nombre: `${prefijo} transacción ${String(confirmar)}`, resumen: 'R' } as never,
        overrideAccess: false,
        req: { transactionID },
        user: u.editor,
      })
      assert.deepEqual(await para(), [])
      await (confirmar ? payload.db.commitTransaction(transactionID) : payload.db.rollbackTransaction(transactionID))
      assert.deepEqual(await para(), confirmar ? [correo('admin')] : [])
    }
  })

  it('un título con HTML y saltos de línea sale escapado y en una línea', async () => {
    await nuevaArea(u.editor, { _status: 'published', nombre: `${prefijo} <script>alert("x")</script>\r\nBcc: otro@ejemplo.test` })
    await para()
    const m = enviados[0]!
    assert.doesNotMatch(String(m.subject), /[\r\n]/)
    assert.doesNotMatch(String(m.html), /<script/i)
    assert.match(String(m.html), /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt; Bcc:/)
    assert.doesNotMatch(String(m.text), /\r|\nBcc:/)
  })
})

describe('olvidé mi contraseña', () => {
  it('envía el enlace con la dirección configurada', async () => {
    const token = await payload.forgotPassword({ collection: 'users', data: { email: u.admin.email } })
    assert.deepEqual(await para(), [u.admin.email])
    const enlace = `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/reset/${String(token)}`
    assert.ok(String(enviados[0]!.html).includes(enlace))
    assert.ok(String(enviados[0]!.text).includes(enlace))
    assert.equal(enviados[0]!.subject, 'Cambia tu contraseña del panel')
  })
})

describe('variables SMTP', () => {
  it('interpreta remitente, puerto y TLS; sin datos o con errores queda desactivado', () => {
    const c = leerSMTP({ SMTP_FROM: '"Equipo 8291" <a@b.co>', SMTP_HOST: 'smtp.gmail.com', SMTP_PASS: 'x', SMTP_SECURE: 'true', SMTP_USER: 'a@b.co' }).config
    assert.deepEqual([c?.puerto, c?.seguro, c?.nombre, c?.correo], [465, true, 'Equipo 8291', 'a@b.co'])
    assert.equal(leerSMTP({ SMTP_FROM: 'a@b.co', SMTP_HOST: 'h', SMTP_PORT: '587' }).config?.seguro, false)
    for (const malo of [{}, { SMTP_HOST: 'h' }, { SMTP_HOST: 'h', SMTP_FROM: 'a@b.co', SMTP_PORT: 'abc' }, { SMTP_HOST: 'h', SMTP_USER: 'a@b.co' }]) {
      assert.equal(leerSMTP(malo).config, null)
    }
  })
})
