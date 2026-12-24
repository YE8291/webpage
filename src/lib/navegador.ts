// Descripción aproximada del navegador y del sistema a partir del User-Agent. Solo sirve para que
// una persona reconozca su dispositivo; cualquiera puede falsear esta cabecera.

const navegadores: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/(OPR|Opera)\//, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/(Firefox|FxiOS)\//, 'Firefox'],
  [/(Chrome|CriOS|Chromium|HeadlessChrome)\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]

const sistemas: [RegExp, string][] = [
  [/iPad/, 'iPadOS'],
  [/iPhone|iPod/, 'iOS'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux|X11/, 'Linux'],
]

const buscar = (lista: [RegExp, string][], ua: string) => lista.find(([r]) => r.test(ua))?.[1] ?? 'Desconocido'

export function describirNavegador(userAgent: string | null | undefined): { navegador: string; sistema: string } {
  const ua = (userAgent ?? '').slice(0, 400)
  return { navegador: buscar(navegadores, ua), sistema: buscar(sistemas, ua) }
}
