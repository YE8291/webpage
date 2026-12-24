// Inicio de sesión con Google (contra un proveedor OIDC falso en 127.0.0.1), sesiones, cuenta
// activa, dispositivos nuevos, registro de actividad y resumen semanal. No sale nada a internet.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { after, before, beforeEach, describe, it } from 'node:test'

import type { Payload, SendEmailOptions } from 'payload'

import { esperarEnvios, usarTransporte } from '../src/lib/correo'
import { destinoSeguro } from '../src/lib/accesoGoogleComun'
import { leerGoogle } from '../src/lib/googleConfig'
import { describirNavegador } from '../src/lib/navegador'
import { cerrar, crearUsuarios, iniciar, limpiarSeguridad, prefijo } from './entorno'
import { crearProveedor, type Alteracion, type Proveedor } from './oidcFalso'

const base = 'http://127.0.0.1:3104'
const clave = 'Clave-de-prueba-123'
const correo = (nombre: string) => `${prefijo}-${nombre}@ejemplo.test`
const firefox = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'
const DIA = 24 * 60 * 60 * 1000

type Rest = (req: Request, ctx: { params: Promise<{ slug: string[] }> }) => Promise<Response>
type Usuarios = Awaited<ReturnType<typeof crearUsuarios>>

let payload: Payload
let proveedor: Proveedor
let u: Usuarios
let rest: Record<'DELETE' | 'GET' | 'PATCH' | 'POST', Rest>
let google: typeof import('../src/lib/accesoGoogle')
let config: NonNullable<typeof import('../src/env').env.google>
let resumen: typeof import('../src/lib/resumen')
let actividad: typeof import('../src/lib/actividad')
let enviados: SendEmailOptions[] = []
let ipN = 0

const nuevaIP = () => `203.0.113.${(ipN += 1)}`

const api = (
  metodo: keyof typeof rest,
  ruta: string,
  o: { cookie?: string; cuerpo?: unknown; ip?: string; ua?: string } = {},
) => {
  const url = new URL(`${base}/api/${ruta}`)
  return rest[metodo](
    new Request(url, {
      body: o.cuerpo ? JSON.stringify(o.cuerpo) : undefined,
      headers: {
        'content-type': 'application/json',
        'user-agent': o.ua ?? firefox,
        ...(o.ip ? { 'cf-connecting-ip': o.ip } : {}),
        ...(o.cookie ? { cookie: o.cookie } : {}),
      },
      method: metodo,
    }),
    { params: Promise.resolve({ slug: url.pathname.replace('/api/', '').split('/') }) },
  )
}

/** "nombre=valor" de una cookie puesta por una respuesta. */
const cookie = (r: Response, nombre: string): string | null =>
  r.headers
    .getSetCookie()
    .map((c) => c.split(';')[0]!)
    .find((c) => c.startsWith(`${nombre}=`) && c.length > nombre.length + 1) ?? null

const yo = async (galleta: string) =>
  ((await (await api('GET', 'users/me', { cookie: galleta })).json()) as { user: null | { email: string; id: number } }).user

type Vuelta = {
  alterar?: Alteracion
  ip?: string
  redirect?: string
  ua?: string
  /** Manipula la URL de retorno o las cookies antes de volver. */
  manipular?: (url: URL, cookie: string) => { cookie: string; url: URL }
  cookieDispositivo?: string
}

/** El recorrido completo: el sitio -> proveedor -> retorno. */
async function entrarConGoogle(email: string, o: Vuelta = {}) {
  proveedor.alterar(o.alterar ?? {})
  const ip = o.ip ?? nuevaIP()
  const q = o.redirect ? `?redirect=${encodeURIComponent(o.redirect)}` : ''
  const ida = await google.iniciarAcceso(new Request(`${base}/auth/google${q}`, { headers: { 'cf-connecting-ip': ip } }))
  const autorizar = new URL(ida.headers.get('location')!)
  autorizar.searchParams.set('usuario', email)
  const alla = await fetch(autorizar, { redirect: 'manual' })
  let url = new URL(alla.headers.get('location')!)
  let galleta = cookie(ida, 'yellow-google')!
  if (o.manipular) ({ cookie: galleta, url } = o.manipular(url, galleta))
  const volver = () =>
    google.retornoAcceso(
      new Request(url, {
        headers: {
          'cf-connecting-ip': ip,
          cookie: [galleta, o.cookieDispositivo].filter(Boolean).join('; '),
          'user-agent': o.ua ?? firefox,
        },
      }),
      async () => payload,
    )
  const respuesta = await volver()
  await esperarEnvios()
  return { destino: respuesta.headers.get('location'), ida, respuesta, sesion: cookie(respuesta, 'payload-token'), volver }
}

async function entrarConClave(email: string, password = clave, o: { cookie?: string; ip?: string; ua?: string } = {}) {
  const r = await api('POST', 'users/login', { cuerpo: { email, password }, ip: o.ip ?? nuevaIP(), ...o })
  await esperarEnvios()
  return { dispositivo: cookie(r, 'payload-dispositivo'), estado: r.status, sesion: cookie(r, 'payload-token') }
}

const registro = async (evento?: string) => {
  await esperarEnvios()
  const r = await payload.find({
    collection: 'registro-actividad',
    depth: 0,
    limit: 500,
    overrideAccess: true,
    sort: 'createdAt',
    ...(evento ? { where: { evento: { equals: evento } } } : {}),
  })
  return r.docs
}

const usuario = (id: number) => payload.findByID({ collection: 'users', id, overrideAccess: true, showHiddenFields: true })
const cambiar = (id: number, data: Record<string, unknown>, quien = u.admin) =>
  payload.update({ collection: 'users', data: data as never, id, overrideAccess: false, user: quien })

/** Deja las cuentas como recién creadas. */
async function restaurar() {
  for (const x of [u.admin, u.editor, u.colaborador]) {
    await payload.db.updateOne({
      collection: 'users',
      data: { activo: true, googleSub: null, googleVinculadoEl: null, lockUntil: null, loginAttempts: 0 },
      id: x.id,
    })
  }
}

before(async () => {
  proveedor = await crearProveedor({ clientId: 'cliente-de-prueba', clientSecret: 'secreto-de-prueba' })
  Object.assign(process.env, {
    GOOGLE_ALLOWED_DOMAINS: '',
    GOOGLE_CLIENT_ID: 'cliente-de-prueba',
    GOOGLE_CLIENT_SECRET: 'secreto-de-prueba',
    GOOGLE_OIDC_TEST_ISSUER: proveedor.emisor,
    NEXT_PUBLIC_SERVER_URL: base,
    TRUSTED_PROXY_HEADER: 'cf-connecting-ip',
  })
  payload = await iniciar()
  u = await crearUsuarios(payload)
  google = await import('../src/lib/accesoGoogle')
  resumen = await import('../src/lib/resumen')
  actividad = await import('../src/lib/actividad')
  config = (await import('../src/env')).env.google!
  const { default: c } = await import('../src/payload.config')
  const r = await import('@payloadcms/next/routes')
  rest = { DELETE: r.REST_DELETE(c) as Rest, GET: r.REST_GET(c) as Rest, PATCH: r.REST_PATCH(c) as Rest, POST: r.REST_POST(c) as Rest }
})

beforeEach(async () => {
  await restaurar()
  await limpiarSeguridad(payload)
  google.reiniciarLimitesGoogle()
  config.dominios = []
  enviados = []
  usarTransporte(async (m) => void enviados.push(m))
})

after(async () => {
  usarTransporte(null)
  await cerrar(payload)
  await proveedor.cerrar()
})

describe('entrar con Google', () => {
  it('la ida lleva state, nonce y PKCE, con cookie httpOnly firmada de 10 minutos', async () => {
    const r = await google.iniciarAcceso(new Request(`${base}/auth/google`))
    const url = new URL(r.headers.get('location')!)
    assert.equal(url.origin, proveedor.emisor)
    assert.equal(url.searchParams.get('redirect_uri'), `${base}/auth/google/callback`)
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256')
    for (const p of ['state', 'nonce', 'code_challenge']) assert.ok(url.searchParams.get(p)!.length >= 40, p)
    const galleta = r.headers.getSetCookie()[0]!
    assert.match(galleta, /^yellow-google=.+; /)
    for (const atributo of [/Max-Age=600/, /HttpOnly/, /SameSite=Lax/, /Path=\/auth\/google/]) assert.match(galleta, atributo)
    assert.doesNotMatch(galleta, /Secure/)
  })

  it('usuario registrado: sesión como la de la contraseña, /api/users/me la acepta y logout la invalida', async () => {
    const r = await entrarConGoogle(correo('editor').toUpperCase(), { redirect: '/admin/collections/areas?limit=10' })
    assert.equal(r.destino, '/admin/collections/areas?limit=10')
    assert.ok(r.sesion)
    const galleta = r.respuesta.headers.getSetCookie().find((c) => c.startsWith('payload-token='))!
    assert.match(galleta, /HttpOnly=true/)
    assert.match(galleta, /SameSite=Lax/)
    const vence = new Date(/Expires=([^;]+)/.exec(galleta)![1]!).getTime()
    assert.ok(Math.abs(vence - Date.now() - 8 * 3600_000) < 60_000)

    const guardado = await usuario(u.editor.id)
    assert.match(String(guardado.googleSub), /^sub-/)
    assert.ok(guardado.googleVinculadoEl)
    assert.equal(guardado.sessions?.length, 1)
    assert.equal((await yo(r.sesion!))?.email, correo('editor'))

    // Nadie ve el identificador, ni el propio usuario ni un administrador.
    const visto = await payload.findByID({ collection: 'users', id: u.editor.id, overrideAccess: false, user: u.admin })
    assert.equal('googleSub' in visto, false)

    assert.equal((await api('POST', 'users/logout', { cookie: r.sesion! })).status, 200)
    assert.equal(await yo(r.sesion!), null)
    await esperarEnvios()
    assert.equal((await registro('salida')).length, 1)
    assert.equal((await registro('google-vinculado')).length, 1)
    assert.equal((await registro('acceso'))[0]!.metodo, 'google')
  })

  const rechazos: [string, Vuelta, 'denegado' | 'error'][] = [
    ['firma inválida', { alterar: { clave: 'ajena' } }, 'error'],
    ['clave desconocida', { alterar: { clave: 'desconocida' } }, 'error'],
    ['aud incorrecto', { alterar: { claims: { aud: 'otro-cliente' } } }, 'error'],
    ['aud con un destinatario extra', { alterar: { claims: { aud: ['cliente-de-prueba', 'otro'] } } }, 'error'],
    ['iss incorrecto', { alterar: { claims: { iss: 'https://accounts.google.com' } } }, 'error'],
    ['token vencido', { alterar: { claims: { exp: Math.floor(Date.now() / 1000) - 120 } } }, 'error'],
    ['iat demasiado antiguo', { alterar: { claims: { iat: Math.floor(Date.now() / 1000) - 3600 } } }, 'error'],
    ['sin exp', { alterar: { claims: { exp: undefined } } }, 'error'],
    ['nonce alterado', { alterar: { claims: { nonce: 'otro' } } }, 'error'],
    ['email_verified false', { alterar: { claims: { email_verified: false } } }, 'error'],
    [
      'state alterado',
      { manipular: (url, c) => (url.searchParams.set('state', 'otro'), { cookie: c, url }) },
      'error',
    ],
    ['cookie alterada', { manipular: (url, c) => ({ cookie: `${c.slice(0, -4)}AAAA`, url }) }, 'error'],
    ['sin cookie', { manipular: (url) => ({ cookie: '', url }) }, 'error'],
    ['código inventado', { manipular: (url, c) => (url.searchParams.set('code', 'x'), { cookie: c, url }) }, 'error'],
  ]
  for (const [nombre, opciones, codigo] of rechazos) {
    it(`rechaza: ${nombre}`, async () => {
      const r = await entrarConGoogle(correo('editor'), opciones)
      assert.equal(r.destino, `/admin/login?google=${codigo}`)
      assert.equal(r.sesion, null)
      assert.equal((await usuario(u.editor.id)).googleSub ?? null, null)
      assert.equal((await registro('google-denegado')).length, 1)
      assert.equal(enviados.length, 0)
    })
  }

  it('la respuesta solo sirve una vez, aunque se conserve la cookie', async () => {
    const r = await entrarConGoogle(correo('editor'))
    assert.ok(r.sesion)
    const otra = await r.volver()
    assert.equal(otra.headers.get('location'), '/admin/login?google=error')
    assert.equal(cookie(otra, 'payload-token'), null)
    // La cookie temporal se manda borrar.
    assert.ok(otra.headers.getSetCookie().some((c) => c.startsWith('yellow-google=;') && c.includes('1970')))
  })

  it('correo no registrado: no crea cuenta y solo anota el dominio', async () => {
    const antes = (await payload.count({ collection: 'users' })).totalDocs
    const r = await entrarConGoogle(`${prefijo}-nadie@escuela.test`)
    assert.equal(r.destino, '/admin/login?google=denegado')
    assert.equal(r.sesion, null)
    assert.equal((await payload.count({ collection: 'users' })).totalDocs, antes)
    const [anotado] = await registro('google-denegado')
    assert.equal(anotado!.persona, 'Cuenta no registrada (@escuela.test)')
    assert.doesNotMatch(JSON.stringify(anotado), /nadie/)
  })

  it('exige el mismo identificador de Google, y un admin puede desvincularlo', async () => {
    assert.ok((await entrarConGoogle(correo('editor'))).sesion)
    const reciclado: Vuelta = { alterar: { claims: { sub: 'otra-persona' } } }
    assert.equal((await entrarConGoogle(correo('editor'), reciclado)).destino, '/admin/login?google=denegado')

    // El propio usuario no puede desvincularlo.
    await cambiar(u.editor.id, { desvincularGoogle: true, googleSub: null }, u.editor)
    assert.ok((await usuario(u.editor.id)).googleSub)

    await cambiar(u.editor.id, { desvincularGoogle: true })
    const libre = await usuario(u.editor.id)
    assert.equal(libre.googleSub, null)
    assert.equal(libre.googleVinculadoEl, null)
    assert.equal((await registro('google-desvinculado')).length, 1)
    assert.ok((await entrarConGoogle(correo('editor'), reciclado)).sesion)
  })

  it('con GOOGLE_ALLOWED_DOMAINS exige hd y dominio del correo', async () => {
    config.dominios = ['otra.test']
    assert.equal((await entrarConGoogle(correo('editor'))).destino, '/admin/login?google=denegado')
    config.dominios = ['ejemplo.test']
    for (const hd of [undefined, 'otra.test']) {
      const r = await entrarConGoogle(correo('editor'), { alterar: { claims: { hd } } })
      assert.equal(r.destino, '/admin/login?google=denegado')
    }
    assert.ok((await entrarConGoogle(correo('editor'))).sesion)
  })

  it('rechaza cuentas desactivadas o bloqueadas', async () => {
    await cambiar(u.editor.id, { activo: false })
    assert.equal((await entrarConGoogle(correo('editor'))).destino, '/admin/login?google=denegado')
    await cambiar(u.editor.id, { activo: true })
    await payload.db.updateOne({ collection: 'users', data: { lockUntil: new Date(Date.now() + 60_000).toISOString() }, id: u.editor.id })
    assert.equal((await entrarConGoogle(correo('editor'))).destino, '/admin/login?google=denegado')
    const motivos = (await registro('google-denegado')).map((r) => r.detalle)
    assert.deepEqual(motivos, ['Cuenta desactivada', 'Cuenta bloqueada'])
  })

  it('solo regresa a rutas relativas dentro de /admin', async () => {
    for (const malo of [
      'https://malo.example', '//malo.example', '/\\malo.example', '/administrador', '/es', '/admin/../es',
      '/admin/%2e%2e/api', 'javascript:alert(1)', '/admin\r\nX: 1', '', null,
    ]) {
      assert.equal(destinoSeguro(malo), '/admin', String(malo))
    }
    assert.equal(destinoSeguro('/admin/collections/users?page=2'), '/admin/collections/users?page=2')
    const r = await entrarConGoogle(correo('editor'), { redirect: 'https://malo.example/admin' })
    assert.equal(r.destino, '/admin')
  })

  it('limita los intentos por IP', async () => {
    const pedir = (ip: string) =>
      google.iniciarAcceso(new Request(`${base}/auth/google`, { headers: { 'cf-connecting-ip': ip } }))
    for (let i = 0; i < google.limitesGoogle.maximo; i += 1) {
      assert.match((await pedir('198.51.100.7')).headers.get('location')!, /\/authorize/)
    }
    assert.equal((await pedir('198.51.100.7')).headers.get('location'), '/admin/login?google=limite')
    assert.match((await pedir('198.51.100.8')).headers.get('location')!, /\/authorize/)

    const volver = (ip: string) =>
      google.retornoAcceso(new Request(`${base}/auth/google/callback`, { headers: { 'cf-connecting-ip': ip } }), async () => payload)
    for (let i = 0; i < google.limitesGoogle.maximo; i += 1) await volver('198.51.100.9')
    assert.equal((await volver('198.51.100.9')).headers.get('location'), '/admin/login?google=limite')
    await esperarEnvios()
  })
})

describe('cuenta activa', () => {
  it('desactivar corta las sesiones abiertas e impide entrar de cualquier forma', async () => {
    const conClave = await entrarConClave(correo('editor'))
    const conGoogle = await entrarConGoogle(correo('editor'))
    assert.ok(await yo(conClave.sesion!))
    assert.ok(await yo(conGoogle.sesion!))

    await cambiar(u.editor.id, { activo: false })
    assert.equal(await yo(conClave.sesion!), null)
    assert.equal(await yo(conGoogle.sesion!), null)
    const otra = await entrarConClave(correo('editor'))
    assert.equal(otra.estado, 401)
    assert.equal(otra.sesion, null)
    assert.equal((await usuario(u.editor.id)).sessions?.length ?? 0, 0)

    const token = await payload.forgotPassword({ collection: 'users', data: { email: correo('editor') }, disableEmail: true })
    await assert.rejects(
      payload.resetPassword({ collection: 'users', data: { password: clave, token: String(token) }, overrideAccess: true }),
    )

    await cambiar(u.editor.id, { activo: true })
    assert.equal(await yo(conClave.sesion!), null)
    assert.ok((await entrarConClave(correo('editor'))).sesion)
    assert.equal((await registro('cuenta-desactivada')).length, 1)
    assert.equal((await registro('cuenta-activada')).length, 1)
    assert.ok((await registro('acceso-fallido')).some((r) => r.detalle === 'Cuenta desactivada'))
  })

  it('solo un admin la cambia, y no sobre sí mismo', async () => {
    await cambiar(u.colaborador.id, { activo: false }, u.colaborador)
    assert.equal((await usuario(u.colaborador.id)).activo, true)
    await assert.rejects(cambiar(u.colaborador.id, { activo: false }, u.editor))
    await assert.rejects(cambiar(u.admin.id, { activo: false }), /propia cuenta/)
  })
})

describe('dispositivos', () => {
  for (const metodo of ['contraseña', 'Google'] as const) {
    it(`con ${metodo}: uno nuevo avisa por correo y uno conocido no`, async () => {
      const entrar = async (dispositivo?: string) => {
        if (metodo === 'contraseña') {
          return (await entrarConClave(correo('editor'), clave, { cookie: dispositivo, ip: '192.0.2.10' })).dispositivo
        }
        const r = await entrarConGoogle(correo('editor'), { cookieDispositivo: dispositivo, ip: '192.0.2.10' })
        return cookie(r.respuesta, 'payload-dispositivo')
      }
      // La preferencia de notificaciones no apaga este aviso de seguridad.
      await cambiar(u.editor.id, { notificacionesCorreo: false })
      const dispositivo = await entrar()
      assert.ok(dispositivo)
      assert.equal(enviados.length, 1)
      const m = enviados[0]!
      assert.equal(m.to, correo('editor'))
      for (const dato of [metodo === 'Google' ? 'Google' : 'Contraseña', 'Firefox en Linux', '192.0.2.10', 'administrador', 'contraseña']) {
        assert.ok(String(m.text).includes(dato), dato)
      }
      assert.equal(await entrar(dispositivo), dispositivo)
      assert.equal(enviados.length, 1)
      await entrar()
      assert.equal(enviados.length, 2)

      const guardados = await payload.find({ collection: 'dispositivos', overrideAccess: true, pagination: false })
      assert.equal(guardados.docs.length, 2)
      assert.ok(!JSON.stringify(guardados.docs).includes(dispositivo.split('=')[1]!))
      await cambiar(u.editor.id, { notificacionesCorreo: true })
    })
  }

  it('la misma cookie es un dispositivo nuevo para otra cuenta', async () => {
    const a = await entrarConClave(correo('editor'))
    await entrarConClave(correo('colaborador'), clave, { cookie: a.dispositivo! })
    assert.deepEqual(enviados.map((m) => m.to), [correo('editor'), correo('colaborador')])
  })

  it('describe navegador y sistema', () => {
    const casos: [string, string, string][] = [
      [firefox, 'Firefox', 'Linux'],
      ['Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36 Edg/130', 'Edge', 'Windows'],
      ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605 Version/18 Mobile Safari/604', 'Safari', 'iOS'],
      ['Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36', 'Chrome', 'Android'],
      ['curl/8', 'Desconocido', 'Desconocido'],
    ]
    for (const [ua, navegador, sistema] of casos) assert.deepEqual(describirNavegador(ua), { navegador, sistema })
  })
})

describe('registro de actividad', () => {
  it('anota fallos sin guardar correos desconocidos, y el bloqueo una sola vez', async () => {
    await entrarConClave(correo('nadie'), 'mala', { ip: '192.0.2.20' })
    for (let i = 0; i < 7; i += 1) await entrarConClave(correo('editor'), 'mala', { ip: '192.0.2.21' })
    const fallos = await registro('acceso-fallido')
    assert.equal(fallos.length, 8)
    assert.equal(fallos[0]!.persona, 'Cuenta no registrada')
    assert.doesNotMatch(JSON.stringify(fallos[0]), /nadie/)
    assert.equal(fallos[0]!.ip, '192.0.2.20')
    assert.equal(fallos[0]!.navegador, 'Firefox')
    assert.equal(fallos[1]!.usuario, u.editor.id)
    assert.equal((await registro('bloqueo')).length, 1)
  })

  it('anota publicar, despublicar, papelera y borrar', async () => {
    const division = await payload.create({ collection: 'divisiones', data: { nombre: `${prefijo} registro` } as never })
    const o = { collection: 'areas' as const, overrideAccess: false, user: u.editor }
    const area = await payload.create({ ...o, data: { division: division.id, nombre: `${prefijo} registro`, resumen: 'R' } as never })
    await payload.update({ ...o, data: { resumen: 'borrador' }, draft: true, id: area.id })
    await payload.update({ ...o, data: { _status: 'published' }, id: area.id })
    // Guardar un borrador sobre lo publicado no es despublicar.
    await payload.update({ ...o, data: { resumen: 'pendiente' }, draft: true, id: area.id })
    await payload.update({ ...o, data: { _status: 'draft' }, id: area.id })
    await payload.update({ ...o, data: { _status: 'draft' }, id: area.id })
    await payload.update({ ...o, data: { deletedAt: new Date().toISOString() }, id: area.id })
    await payload.delete({ collection: 'areas', id: area.id, overrideAccess: false, trash: true, user: u.admin })
    await payload.delete({ collection: 'divisiones', id: division.id, overrideAccess: false, user: u.admin })
    const eventos = (await registro()).map((r) => r.evento)
    assert.deepEqual(eventos, ['publicar', 'despublicar', 'papelera', 'borrar', 'borrar'])
    assert.match(String((await registro('publicar'))[0]!.detalle), /^Área «prueba-automatica registro»$/)
  })

  it('anota publicar y despublicar la página de inicio', async () => {
    const guardar = (data: Record<string, unknown>, draft = false) =>
      payload.updateGlobal({ data: data as never, draft, overrideAccess: false, slug: 'inicio', user: u.admin })
    await guardar({ _status: 'published', heroTitulo: 'Inicio de prueba' })
    await guardar({ heroTexto: 'pendiente' }, true)
    await guardar({ _status: 'draft' })
    assert.deepEqual((await registro()).map((r) => r.evento), ['publicar', 'despublicar'])
  })

  it('anota altas, cambios de rol y bajas', async () => {
    const nuevo = await payload.create({
      collection: 'users',
      data: { email: correo('nuevo'), nombre: 'Nuevo', password: clave, rol: 'colaborador' },
      overrideAccess: false,
      user: u.admin,
    })
    await cambiar(nuevo.id, { rol: 'editor' })
    await entrarConClave(correo('nuevo'))
    await payload.delete({ collection: 'users', id: nuevo.id, overrideAccess: false, user: u.admin })
    const todo = await registro()
    assert.deepEqual(
      todo.filter((r) => r.evento !== 'acceso' && r.evento !== 'dispositivo-nuevo').map((r) => r.evento),
      ['usuario-alta', 'rol-cambiado', 'usuario-baja'],
    )
    assert.match(String((await registro('rol-cambiado'))[0]!.detalle), /Colaborador → Editor\. Por admin/)
    assert.equal((await payload.count({ collection: 'dispositivos', overrideAccess: true })).totalDocs, 0)
  })

  it('solo lo lee un admin y nadie lo crea, cambia ni borra', async () => {
    await entrarConClave(correo('editor'))
    const [fila] = await registro()
    for (const quien of [u.editor, u.colaborador, null]) {
      await assert.rejects(payload.find({ collection: 'registro-actividad', overrideAccess: false, user: quien }))
    }
    assert.ok((await payload.find({ collection: 'registro-actividad', overrideAccess: false, user: u.admin })).totalDocs > 0)
    const admin = (await entrarConClave(correo('admin'))).sesion!
    const editor = (await entrarConClave(correo('editor'))).sesion!
    assert.equal((await api('GET', 'registro-actividad', { cookie: editor })).status, 403)
    assert.equal((await api('GET', 'registro-actividad', { cookie: admin })).status, 200)
    assert.equal((await api('POST', 'registro-actividad', { cookie: admin, cuerpo: { evento: 'acceso' } })).status, 403)
    assert.equal((await api('PATCH', `registro-actividad/${fila!.id}`, { cookie: admin, cuerpo: { detalle: 'x' } })).status, 403)
    assert.equal((await api('DELETE', `registro-actividad/${fila!.id}`, { cookie: admin })).status, 403)
    assert.equal((await api('GET', 'dispositivos', { cookie: admin })).status, 403)
    assert.equal((await api('POST', 'registro-actividad/resumen-de-prueba', { cookie: editor })).status, 403)

    enviados = []
    const r = await api('POST', 'registro-actividad/resumen-de-prueba', { cookie: admin })
    assert.equal(r.status, 200)
    assert.deepEqual(enviados.map((m) => m.to), [correo('admin')])
    assert.match(String(enviados[0]!.subject), /^\[Prueba\] Resumen semanal/)
  })

  it('un fallo al anotar no rompe la acción', async () => {
    const original = payload.create.bind(payload)
    payload.create = (async (args: Parameters<typeof original>[0]) => {
      if (args.collection === 'registro-actividad') throw new Error('sin base')
      return original(args)
    }) as typeof payload.create
    try {
      assert.ok((await entrarConClave(correo('editor'))).sesion)
      assert.equal((await registro()).length, 0)
    } finally {
      payload.create = original as typeof payload.create
    }
  })

  it('purga lo que tiene más de 180 días', async () => {
    const vieja = new Date(Date.now() - 181 * DIA).toISOString()
    const reciente = new Date(Date.now() - 179 * DIA).toISOString()
    for (const [createdAt, persona] of [[vieja, 'vieja'], [reciente, 'reciente']]) {
      await payload.create({ collection: 'registro-actividad', data: { createdAt, evento: 'acceso', persona } as never })
      await payload.create({ collection: 'dispositivos', data: { huella: persona!, ultimoAcceso: createdAt! } })
    }
    await actividad.purgarActividad(payload)
    assert.deepEqual((await registro()).map((r) => r.persona), ['reciente'])
    const d = await payload.find({ collection: 'dispositivos', overrideAccess: true })
    assert.deepEqual(d.docs.map((x) => x.huella), ['reciente'])
  })
})

describe('resumen semanal', () => {
  // Lunes 21 de diciembre de 2026, 8:00 en Torreón (UTC-6).
  const lunes = new Date('2026-12-21T14:00:00.000Z')
  const anotar = (evento: string, persona: string, cuando: Date, extra: Record<string, unknown> = {}) =>
    payload.create({
      collection: 'registro-actividad',
      data: { createdAt: cuando.toISOString(), evento, persona, ...extra } as never,
    })

  it('el corte es el lunes a las 8:00 de Torreón', () => {
    assert.equal(resumen.ultimoCorte(lunes).toISOString(), lunes.toISOString())
    assert.equal(resumen.ultimoCorte(new Date(lunes.getTime() - 1)).toISOString(), '2026-12-14T14:00:00.000Z')
    assert.equal(resumen.ultimoCorte(new Date(lunes.getTime() + 6 * DIA)).toISOString(), lunes.toISOString())
  })

  it('no manda nada al estrenarse, envía una sola vez y recupera lo perdido tras un apagado', async () => {
    const antes = new Date(lunes.getTime() - 3 * DIA)
    assert.equal(await resumen.revisarResumen(payload, antes), 'iniciado')
    assert.equal(await resumen.revisarResumen(payload, new Date(lunes.getTime() - 60_000)), 'al-dia')
    assert.equal(enviados.length, 0)

    await anotar('acceso', 'Ana', antes, { metodo: 'google' })
    await anotar('acceso', 'Ana', antes, { metodo: 'contrasena' })
    await anotar('acceso-fallido', 'Beto', antes)
    await anotar('bloqueo', 'Beto', antes)
    await anotar('google-denegado', 'Cuenta no registrada (@x.test)', antes, { detalle: 'Correo no registrado' })
    await anotar('dispositivo-nuevo', 'Ana', antes, { navegador: 'Chrome', sistema: 'Android' })
    await anotar('publicar', 'Ana', antes, { detalle: 'Área «Diseño <b>»' })
    await anotar('acceso', 'Fuera de la semana', new Date(lunes.getTime() + 60_000))

    // El servidor estuvo apagado el lunes y arranca el miércoles.
    const miercoles = new Date(lunes.getTime() + 2 * DIA)
    const [a, b] = await Promise.all([resumen.revisarResumen(payload, miercoles), resumen.revisarResumen(payload, miercoles)])
    assert.deepEqual([a, b].sort(), ['en-curso', 'enviado'])
    assert.deepEqual(enviados.map((m) => m.to), [correo('admin')])
    const texto = String(enviados[0]!.text)
    for (const dato of [
      'Ana: 2 veces (Contraseña 1, Google 1)',
      'INTENTOS FALLIDOS CON CONTRASEÑA\n- Beto: 1 vez',
      'CUENTAS BLOQUEADAS POR INTENTOS\n- Beto: 1 vez',
      'Cuenta no registrada (@x.test). Correo no registrado (1 vez)',
      'Ana: Chrome en Android',
      'Área «Diseño <b>», por Ana',
    ]) {
      assert.ok(texto.includes(dato), dato)
    }
    assert.ok(!texto.includes('Fuera de la semana'))
    assert.ok(String(enviados[0]!.html).includes('Diseño &lt;b&gt;'))
    assert.equal(await resumen.revisarResumen(payload, miercoles), 'al-dia')
    assert.equal(enviados.length, 1)
  })

  it('si no sale ningún correo lo reintenta, y respeta la preferencia', async () => {
    await resumen.revisarResumen(payload, new Date(lunes.getTime() - 3 * DIA))
    usarTransporte(null)
    assert.equal(await resumen.revisarResumen(payload, lunes), 'sin-correo')
    usarTransporte(async () => {
      throw new Error('caído')
    })
    assert.equal(await resumen.revisarResumen(payload, lunes), 'fallo')
    usarTransporte(async (m) => void enviados.push(m))
    await cambiar(u.admin.id, { notificacionesCorreo: false })
    assert.equal(await resumen.revisarResumen(payload, lunes), 'sin-destinatarios')
    assert.equal(enviados.length, 0)
    await cambiar(u.admin.id, { notificacionesCorreo: true })
  })
})

describe('proveedor de pruebas', () => {
  const vars = { GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b', GOOGLE_OIDC_TEST_ISSUER: 'http://127.0.0.1:9' }

  it('se niega con https, en producción sin confirmación o fuera de este equipo', () => {
    assert.throws(() => leerGoogle(vars, 'https://sitio.test'), /https/)
    assert.throws(() => leerGoogle({ ...vars, GOOGLE_OIDC_TEST_CONFIRM: 'solo-pruebas' }, 'https://sitio.test'), /https/)
    assert.throws(() => leerGoogle({ ...vars, NODE_ENV: 'production' }, base), /production/)
    assert.throws(() => leerGoogle({ ...vars, GOOGLE_OIDC_TEST_ISSUER: 'http://malo.example' }, base), /este mismo equipo/)
    // Se niega aunque Google no esté configurado.
    assert.throws(() => leerGoogle({ GOOGLE_OIDC_TEST_ISSUER: vars.GOOGLE_OIDC_TEST_ISSUER }, 'https://sitio.test'))
    assert.ok(leerGoogle({ ...vars, GOOGLE_OIDC_TEST_CONFIRM: 'solo-pruebas', NODE_ENV: 'production' }, base))
    assert.equal(leerGoogle({}, base), null)
    assert.equal(leerGoogle({ GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' }, 'https://sitio.test')!.jwksURL, 'https://www.googleapis.com/oauth2/v3/certs')
  })

  it('la aplicación no arranca con él en modo https', () => {
    const r = spawnSync(process.execPath, ['--import', './test/registrar.mjs', '-e', "await import('./src/payload.config.ts')"], {
      encoding: 'utf8',
      env: { ...process.env, ...vars, NEXT_PUBLIC_SERVER_URL: 'https://sitio.test' },
    })
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /solo para pruebas/)
  })
})
