import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  crearLimitador,
  crearLimitadores,
  crearToken,
  huellaMarca,
  obtenerIP,
  permitirIntento,
  tiempoMinimoMs,
  verificarToken,
  vigenciaTokenMs,
} from '../src/lib/antispam'
import { correoValido, limites, limpiarTexto, validarFormulario } from '../src/lib/formularios'
import { eventoJsonLd, organizacionJsonLd, serializarJsonLd } from '../src/lib/jsonld'
import { construirRobots, construirSitemap } from '../src/lib/seo'

const opciones = [
  { guardado: 'Diseño', valor: '4' },
  { guardado: 'Programación', valor: '7' },
]
const bueno = {
  correo: 'ana@ejemplo.com',
  interes: '4',
  mensaje: 'Quiero unirme al equipo de robótica.',
  nombre: 'Ana Pérez',
  privacidad: 'on',
}

describe('validación de formularios', () => {
  it('acepta un envío correcto de Únete y guarda el nombre del área', () => {
    const r = validarFormulario('unete', bueno, opciones)
    assert.equal(r.ok, true)
    if (r.ok) {
      assert.equal(r.datos.interes, 'Diseño')
      assert.equal(r.datos.organizacion, null)
    }
  })

  it('"Aún no lo sé" (vacío) es válido y no guarda área', () => {
    const r = validarFormulario('unete', { ...bueno, interes: '' }, opciones)
    assert.equal(r.ok && r.datos.interes, null)
  })

  it('rechaza un área que no está entre las publicadas', () => {
    const r = validarFormulario('unete', { ...bueno, interes: '999' }, opciones)
    assert.equal(!r.ok && r.errores.interes, 'opcion')
  })

  it('exige los campos obligatorios y el aviso de privacidad, y conserva lo escrito', () => {
    const r = validarFormulario('unete', { correo: 'x', mensaje: '', nombre: '  ' }, opciones)
    assert.equal(r.ok, false)
    if (!r.ok) {
      assert.equal(r.errores.nombre, 'obligatorio')
      assert.equal(r.errores.correo, 'correo')
      assert.equal(r.errores.mensaje, 'obligatorio')
      assert.equal(r.errores.privacidad, 'privacidad')
      assert.equal(r.valores.correo, 'x')
    }
  })

  it('aplica límites de longitud', () => {
    const r = validarFormulario(
      'unete',
      { ...bueno, mensaje: 'a'.repeat(limites.mensaje + 1), nombre: 'n'.repeat(limites.nombre + 1) },
      opciones,
    )
    assert.equal(!r.ok && r.errores.mensaje, 'largo')
    assert.equal(!r.ok && r.errores.nombre, 'largo')
    const corto = validarFormulario('unete', { ...bueno, mensaje: 'hola' }, opciones)
    assert.equal(!corto.ok && corto.errores.mensaje, 'corto')
  })

  it('Patrocínanos exige la organización y el nivel es opcional', () => {
    const sin = validarFormulario('patrocinio', { ...bueno, interes: '' }, [])
    assert.equal(!sin.ok && sin.errores.organizacion, 'obligatorio')
    const con = validarFormulario('patrocinio', { ...bueno, interes: '', organizacion: 'Taller Torreón' }, [])
    assert.equal(con.ok && con.datos.organizacion, 'Taller Torreón')
  })

  it('Únete ignora campos de más como teléfono, edad o escuela', () => {
    const r = validarFormulario('unete', { ...bueno, edad: '15', escuela: 'X', telefono: '871' }, opciones)
    assert.equal(r.ok, true)
    if (r.ok) assert.deepEqual(Object.keys(r.datos).sort(), ['correo', 'interes', 'mensaje', 'nombre', 'organizacion'])
  })

  it('limpia caracteres de control y espacios', () => {
    assert.equal(limpiarTexto('  Ana\u0000   \n Pérez  '), 'Ana Pérez')
    assert.equal(limpiarTexto('a\r\nb', true), 'a\nb')
    assert.equal(limpiarTexto(42), '')
  })

  it('valida correos', () => {
    assert.equal(correoValido('ana@ejemplo.com'), true)
    assert.equal(correoValido('ana@@ejemplo.com'), false)
    assert.equal(correoValido('ana@ejemplo'), false)
    assert.equal(correoValido('a b@ejemplo.com'), false)
    assert.equal(correoValido('a\n@ejemplo.com'), false)
  })
})

describe('antispam', () => {
  const secreto = 'secreto-de-prueba'
  const t0 = 1_700_000_000_000

  it('el token es válido pasado el tiempo mínimo', () => {
    const token = crearToken('unete', secreto, t0)
    const r = verificarToken(token, 'unete', secreto, t0 + tiempoMinimoMs + 1)
    assert.equal(r.ok, true)
  })

  it('rechaza envíos demasiado rápidos, caducados, falsificados y de otro formulario', () => {
    const token = crearToken('unete', secreto, t0)
    assert.deepEqual(verificarToken(token, 'unete', secreto, t0 + 500), { motivo: 'rapido', ok: false })
    assert.deepEqual(verificarToken(token, 'unete', secreto, t0 + vigenciaTokenMs + 1), { motivo: 'caducado', ok: false })
    assert.equal(verificarToken(token + 'x', 'unete', secreto, t0 + 10_000).ok, false)
    assert.equal(verificarToken(token, 'patrocinio', secreto, t0 + 10_000).ok, false)
    assert.equal(verificarToken(token, 'unete', 'otro-secreto', t0 + 10_000).ok, false)
    assert.equal(verificarToken(undefined, 'unete', secreto).ok, false)
    assert.equal(verificarToken('a.b.c', 'unete', secreto).ok, false)
  })

  it('la huella de la marca es estable y no revela la marca', () => {
    assert.equal(huellaMarca('abc'), huellaMarca('abc'))
    assert.doesNotMatch(huellaMarca('abc'), /abc/)
  })

  it('el límite por ventana bloquea y luego se libera solo', () => {
    const l = crearLimitador({ maximo: 3, ventanaMs: 1000 })
    assert.deepEqual([1, 2, 3, 4].map(() => l.permitir('a', 0)), [true, true, true, false])
    assert.equal(l.permitir('b', 0), true)
    assert.equal(l.permitir('a', 1001), true)
  })

  it('el límite no crece sin control', () => {
    const l = crearLimitador({ maxClaves: 10, maximo: 1, ventanaMs: 1000 })
    for (let i = 0; i < 100; i++) l.permitir(`k${i}`, 0)
    assert.ok(l.tamano() <= 10)
  })

  it('sin IP conocida se usa un cupo global; con IP, uno por IP', () => {
    const l = crearLimitadores()
    const resultados = Array.from({ length: 70 }, () => permitirIntento(l, null, secreto, 0))
    assert.equal(resultados.filter(Boolean).length, 60)
    assert.equal(permitirIntento(l, null, secreto, 61 * 60 * 1000), true)
    const porIP = Array.from({ length: 12 }, () => permitirIntento(l, '203.0.113.5', secreto, 0))
    assert.equal(porIP.filter(Boolean).length, 10)
    assert.equal(permitirIntento(l, '203.0.113.6', secreto, 0), true)
  })

  it('la IP solo se lee de la cabecera de confianza configurada', () => {
    const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null })
    const cabeceras = h({ 'cf-connecting-ip': '203.0.113.9', 'x-forwarded-for': '1.1.1.1, 198.51.100.4' })
    assert.equal(obtenerIP(cabeceras, null), null)
    assert.equal(obtenerIP(cabeceras, 'cf-connecting-ip'), '203.0.113.9')
    assert.equal(obtenerIP(cabeceras, 'x-forwarded-for'), '198.51.100.4')
    assert.equal(obtenerIP(h({ 'cf-connecting-ip': 'no soy ip<script>' }), 'cf-connecting-ip'), null)
    assert.equal(obtenerIP(h({}), 'cf-connecting-ip'), null)
  })
})

describe('datos estructurados y buscadores', () => {
  it('escapa "<" en el JSON-LD para que no cierre el script', () => {
    const texto = serializarJsonLd({ name: '</script><script>alert(1)</script>' })
    assert.doesNotMatch(texto, /</)
    assert.deepEqual(JSON.parse(texto), { name: '</script><script>alert(1)</script>' })
    assert.doesNotMatch(serializarJsonLd({ a: '\u2028' }), /\u2028/)
  })

  it('el evento solo se genera si sus datos alcanzan', () => {
    const base = {
      fechaInicio: '2026-05-01T16:00:00.000Z',
      lugar: 'Torreón',
      organizador: 'Equipo',
      titulo: 'Taller',
      url: 'https://ejemplo.test/es/actividades/taller',
    }
    assert.equal(eventoJsonLd({ ...base, lugar: '' }), null)
    assert.equal(eventoJsonLd({ ...base, fechaInicio: null }), null)
    assert.equal(eventoJsonLd({ ...base, fechaInicio: 'no es fecha' }), null)
    assert.equal(eventoJsonLd({ ...base, titulo: ' ' }), null)
    const ok = eventoJsonLd({ ...base, fechaFin: '2026-04-01T00:00:00.000Z' })
    assert.equal(ok?.['@type'], 'Event')
    assert.equal(ok && 'endDate' in ok, false)
  })

  it('la organización solo incluye redes con http(s)', () => {
    const o = organizacionJsonLd({
      nombre: 'Equipo',
      redes: { facebook: 'https://facebook.com/x', tiktok: 'javascript:alert(1)', youtube: null },
      url: 'https://ejemplo.test/es',
    })
    assert.deepEqual(o.sameAs, ['https://facebook.com/x'])
  })

  it('robots.txt bloquea todo por defecto y, al permitirlo, excluye admin, API y vista previa', () => {
    const bloqueado = construirRobots(false, 'https://ejemplo.test')
    assert.deepEqual(bloqueado.rules, { disallow: '/', userAgent: '*' })
    assert.equal(bloqueado.sitemap, undefined)
    const abierto = construirRobots(true, 'https://ejemplo.test')
    assert.equal(abierto.sitemap, 'https://ejemplo.test/sitemap.xml')
    const reglas = abierto.rules as { disallow: string[] }
    assert.ok(['/admin', '/api/', '/vista-previa'].every((r) => reglas.disallow.includes(r)))
  })

  it('el mapa del sitio trae ambos idiomas con hreflang', () => {
    const mapa = construirSitemap([{ ruta: '/areas' }], 'https://ejemplo.test')
    assert.deepEqual(mapa.map((m) => m.url), ['https://ejemplo.test/es/areas', 'https://ejemplo.test/en/areas'])
    assert.equal(mapa[0]?.alternates?.languages?.en, 'https://ejemplo.test/en/areas')
  })
})
