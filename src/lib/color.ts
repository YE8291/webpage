// Colores del sitio. Los administradores eligen cualquier color en Configuración; aquí se
// calcula el texto (negro o blanco) que siempre se lee encima y se corrigen combinaciones ilegibles.

const hex = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

const NEGRO = '#0b0b0b'
const BLANCO = '#ffffff'

export const porDefecto = { fondo: '#FFFFFF', primario: '#DCA62A', texto: '#111111' } as const

/** Devuelve el color en formato #rrggbb o el valor de respaldo si no es un hexadecimal válido. */
export function normalizarHex(valor: string | null | undefined, respaldo: string): string {
  const v = (valor ?? '').trim()
  if (!hex.test(v)) return respaldo.toLowerCase()
  if (v.length === 4) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`.toLowerCase()
  return v.toLowerCase()
}

function aRGB(color: string): [number, number, number] {
  const n = parseInt(color.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminancia(color: string): number {
  const [r, g, b] = aRGB(color).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Relación de contraste WCAG entre dos colores #rrggbb (de 1 a 21). */
export function contraste(a: string, b: string): number {
  const la = luminancia(a)
  const lb = luminancia(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Negro o blanco, el que más contraste dé sobre el color indicado. */
export function textoSobre(fondo: string): string {
  return contraste(fondo, NEGRO) >= contraste(fondo, BLANCO) ? NEGRO : BLANCO
}

export type Tema = {
  /** Color de acento sobre una superficie del color del texto (secciones invertidas). */
  acentoInverso: string
  fondo: string
  primario: string
  sobreAcentoInverso: string
  sobrePrimario: string
  texto: string
}

export function calcularTema(entrada: {
  colorFondo?: string | null
  colorPrimario?: string | null
  colorTexto?: string | null
}): Tema {
  const fondo = normalizarHex(entrada.colorFondo, porDefecto.fondo)
  const primario = normalizarHex(entrada.colorPrimario, porDefecto.primario)
  let texto = normalizarHex(entrada.colorTexto, porDefecto.texto)
  // Si el texto elegido no se lee sobre el fondo, se usa negro o blanco.
  if (contraste(texto, fondo) < 4.5) texto = textoSobre(fondo)
  const acentoInverso = contraste(primario, texto) >= 3 ? primario : fondo
  return {
    acentoInverso,
    fondo,
    primario,
    sobreAcentoInverso: textoSobre(acentoInverso),
    sobrePrimario: textoSobre(primario),
    texto,
  }
}

const hex6 = /^#[0-9a-f]{6}$/

/**
 * CSS con las variables del tema. Cada valor se vuelve a comprobar aquí (solo #rrggbb en
 * minúsculas) justo antes de entrar al <style>, sin importar lo que haya guardado la base de datos.
 */
export function temaACSS(entrada: Tema): string {
  const base = calcularTema({})
  const tema = Object.fromEntries(
    Object.entries(entrada).map(([k, v]) => [k, hex6.test(v) ? v : base[k as keyof Tema]]),
  ) as Tema
  return (
    `:root{--primario:${tema.primario};--sobre-primario:${tema.sobrePrimario};` +
    `--fondo:${tema.fondo};--texto:${tema.texto};` +
    `--acento-inverso:${tema.acentoInverso};--sobre-acento-inverso:${tema.sobreAcentoInverso}}`
  )
}

/** Color decorativo de un nivel de patrocinio; solo si es un hexadecimal válido. */
export function colorSeguro(valor: string | null | undefined): string | null {
  const v = (valor ?? '').trim()
  return hex.test(v) ? normalizarHex(v, '#000000') : null
}
