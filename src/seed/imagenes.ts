import sharp from 'sharp'

// Imágenes de relleno neutras: figuras geométricas amarillas y negras con un texto.
// Se generan localmente; no hay descargas, personas ni logotipos reales.

type Forma = 'circulos' | 'diagonales' | 'cuadros' | 'triangulos'

const formas: Record<Forma, (ancho: number, alto: number) => string> = {
  circulos: (w, h) => `
    <circle cx="${w * 0.18}" cy="${h * 0.3}" r="${h * 0.28}" fill="#111"/>
    <circle cx="${w * 0.82}" cy="${h * 0.72}" r="${h * 0.34}" fill="#111"/>
    <circle cx="${w * 0.7}" cy="${h * 0.2}" r="${h * 0.12}" fill="#fff" fill-opacity="0.55"/>`,
  cuadros: (w, h) => `
    <rect x="${w * 0.06}" y="${h * 0.12}" width="${w * 0.3}" height="${h * 0.42}" fill="#111"/>
    <rect x="${w * 0.64}" y="${h * 0.46}" width="${w * 0.3}" height="${h * 0.42}" fill="#111"/>
    <rect x="${w * 0.4}" y="${h * 0.1}" width="${w * 0.14}" height="${h * 0.14}" fill="#fff" fill-opacity="0.55"/>`,
  diagonales: (w, h) => `
    <polygon points="0,${h} ${w * 0.35},${h} ${w * 0.65},0 ${w * 0.3},0" fill="#111"/>
    <polygon points="${w * 0.7},${h} ${w},${h} ${w},${h * 0.4}" fill="#111"/>`,
  triangulos: (w, h) => `
    <polygon points="${w * 0.05},${h * 0.9} ${w * 0.3},${h * 0.2} ${w * 0.55},${h * 0.9}" fill="#111"/>
    <polygon points="${w * 0.5},${h * 0.35} ${w * 0.75},${h * 0.85} ${w * 0.95},${h * 0.35}" fill="#111" fill-opacity="0.85"/>`,
}

const escapar = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function crearImagen(opciones: {
  alto?: number
  ancho?: number
  forma: Forma
  lineas: string[]
}): Promise<Buffer> {
  const ancho = opciones.ancho ?? 1200
  const alto = opciones.alto ?? 800
  const tamano = Math.round(alto * 0.075)
  const texto = opciones.lineas
    .map(
      (linea, i) =>
        `<text x="${ancho / 2}" y="${alto * 0.5 + i * tamano * 1.4}" font-family="DejaVu Sans, Arial, sans-serif" font-size="${tamano}" font-weight="bold" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="${tamano * 0.18}" paint-order="stroke">${escapar(linea)}</text>`,
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">
    <rect width="100%" height="100%" fill="#FFC400"/>${formas[opciones.forma](ancho, alto)}${texto}</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

export type FormaImagen = Forma
