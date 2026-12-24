// Proveedor OpenID Connect FALSO para las pruebas (solo escucha en 127.0.0.1). Imita lo que el
// sitio usa de Google: /authorize, /token (con PKCE) y /jwks. Permite alterar la respuesta.

import { createHash, randomBytes } from 'node:crypto'
import { createServer, type Server } from 'node:http'

import { exportJWK, generateKeyPair, SignJWT } from 'jose'

export type Alteracion = {
  /** Sustituye o quita (undefined) datos del id_token. */
  claims?: Record<string, unknown>
  /** Firma con una clave que el proveedor no publica (con el mismo "kid" o con otro). */
  clave?: 'ajena' | 'desconocida'
}

type Peticion = { challenge: string; clientId: string; nonce: string; redirectUri: string; usuario: string }

export type Proveedor = Awaited<ReturnType<typeof crearProveedor>>

export async function crearProveedor(opciones: { clientId: string; clientSecret: string; puerto?: number }) {
  const buena = await generateKeyPair('RS256')
  const ajena = await generateKeyPair('RS256')
  const jwk = { ...(await exportJWK(buena.publicKey)), alg: 'RS256', kid: 'clave-1', use: 'sig' }
  const codigos = new Map<string, Peticion>()
  const estado: { alteracion: Alteracion; emisor: string } = { alteracion: {}, emisor: '' }

  const idToken = async (p: Peticion): Promise<string> => {
    const { claims = {}, clave } = estado.alteracion
    const ahora = Math.floor(Date.now() / 1000)
    const datos: Record<string, unknown> = {
      aud: p.clientId,
      email: p.usuario,
      email_verified: true,
      exp: ahora + 300,
      iat: ahora,
      iss: estado.emisor,
      nonce: p.nonce,
      sub: `sub-${createHash('sha256').update(p.usuario.toLowerCase()).digest('hex').slice(0, 16)}`,
      ...(p.usuario.endsWith('@gmail.com') ? {} : { hd: p.usuario.split('@')[1] }),
      ...claims,
    }
    return new SignJWT(datos)
      .setProtectedHeader({ alg: 'RS256', kid: clave === 'desconocida' ? 'clave-2' : 'clave-1' })
      .sign(clave ? ajena.privateKey : buena.privateKey)
  }

  const servidor: Server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', estado.emisor)
    const responder = (status: number, cuerpo: string, tipo = 'application/json', extra: Record<string, string> = {}) => {
      res.writeHead(status, { 'Content-Type': tipo, ...extra })
      res.end(cuerpo)
    }
    if (url.pathname === '/jwks') return responder(200, JSON.stringify({ keys: [jwk] }))

    if (url.pathname === '/authorize') {
      const q = url.searchParams
      const usuario = q.get('usuario')
      if (!usuario) {
        const ocultos = [...q]
          .map(([k, v]) => `<input type="hidden" name="${k}" value="${v.replaceAll('"', '&quot;')}">`)
          .join('')
        return responder(
          200,
          `<!doctype html><meta charset="utf-8"><title>Google falso</title><h1>Proveedor de pruebas</h1><form>${ocultos}<label>Correo <input name="usuario" type="email"></label> <button>Continuar</button></form>`,
          'text/html; charset=utf-8',
        )
      }
      const code = randomBytes(16).toString('base64url')
      codigos.set(code, {
        challenge: q.get('code_challenge') ?? '',
        clientId: q.get('client_id') ?? '',
        nonce: q.get('nonce') ?? '',
        redirectUri: q.get('redirect_uri') ?? '',
        usuario,
      })
      const destino = new URL(q.get('redirect_uri') ?? '')
      destino.searchParams.set('code', code)
      destino.searchParams.set('state', q.get('state') ?? '')
      return responder(302, '', 'text/plain', { Location: destino.toString() })
    }

    if (url.pathname === '/token' && req.method === 'POST') {
      let cuerpo = ''
      req.on('data', (d) => (cuerpo += d))
      req.on('end', () => {
        const f = new URLSearchParams(cuerpo)
        const p = codigos.get(f.get('code') ?? '')
        codigos.delete(f.get('code') ?? '')
        const verificador = createHash('sha256').update(f.get('code_verifier') ?? '').digest('base64url')
        if (
          !p ||
          p.challenge !== verificador ||
          p.redirectUri !== f.get('redirect_uri') ||
          f.get('client_id') !== opciones.clientId ||
          f.get('client_secret') !== opciones.clientSecret
        ) {
          return responder(400, JSON.stringify({ error: 'invalid_grant' }))
        }
        void idToken(p).then((t) => responder(200, JSON.stringify({ id_token: t, token_type: 'Bearer' })))
      })
      return
    }
    responder(404, '{}')
  })

  await new Promise<void>((r) => servidor.listen(opciones.puerto ?? 0, '127.0.0.1', r))
  const direccion = servidor.address() as { port: number }
  estado.emisor = `http://127.0.0.1:${direccion.port}`

  return {
    alterar: (a: Alteracion) => (estado.alteracion = a),
    cerrar: () => new Promise<void>((r) => servidor.close(() => r())),
    emisor: estado.emisor,
  }
}
