import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { calcularTema, colorSeguro, contraste, normalizarHex, temaACSS, textoSobre } from '../src/lib/color'

describe('utilidades de color', () => {
  it('normaliza hexadecimales de 3 y 6 dígitos y descarta lo inválido', () => {
    assert.equal(normalizarHex('#FA0', '#000000'), '#ffaa00')
    assert.equal(normalizarHex('#FFC400', '#000000'), '#ffc400')
    assert.equal(normalizarHex('rojo', '#123456'), '#123456')
    assert.equal(normalizarHex('javascript:alert(1)', '#123456'), '#123456')
    assert.equal(normalizarHex(null, '#ABCDEF'), '#abcdef')
  })

  it('calcula el contraste WCAG', () => {
    assert.equal(Math.round(contraste('#000000', '#ffffff')), 21)
    assert.equal(contraste('#777777', '#777777'), 1)
  })

  it('elige texto negro o blanco según el fondo', () => {
    assert.equal(textoSobre('#ffc400'), '#0b0b0b')
    assert.equal(textoSobre('#101010'), '#ffffff')
  })

  it('corrige un texto ilegible sobre el fondo', () => {
    const tema = calcularTema({ colorFondo: '#ffffff', colorTexto: '#fafafa' })
    assert.ok(contraste(tema.texto, tema.fondo) >= 4.5)
  })

  it('el CSS del tema solo contiene colores #rrggbb', () => {
    const css = temaACSS({ ...calcularTema({}), primario: 'red;}</style><script>' })
    assert.doesNotMatch(css, /<|script|red/)
    assert.match(css, /--primario:#[0-9a-f]{6}/)
  })

  it('colorSeguro solo acepta hexadecimales', () => {
    assert.equal(colorSeguro('#FFAA00'), '#ffaa00')
    assert.equal(colorSeguro('url(x)'), null)
    assert.equal(colorSeguro(undefined), null)
  })
})
