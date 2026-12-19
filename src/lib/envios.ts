// Procesamiento de un envío de los formularios públicos, sin depender de Next: la acción del
// servidor (src/lib/accionesFormulario.ts) solo le pasa los datos. Así se puede probar entero.
//
// Orden de las comprobaciones: límite de intentos, campo trampa, token (firma, caducidad y tiempo
// mínimo), validación y guardado. Aquí no se escribe ningún dato personal en los registros.

import type { Payload } from 'payload'

import {
  huellaMarca,
  permitirIntento,
  verificarToken,
  type Limitadores,
} from './antispam'
import {
  campoTrampa,
  validarFormulario,
  type Errores,
  type OpcionInteres,
  type TipoFormulario,
  type Valores,
} from './formularios'
import type { Idioma } from '../i18n/diccionario'

export type ErrorGeneral = 'limite' | 'token' | 'caducado' | 'rapido' | 'servidor'

export type EstadoFormulario = {
  errores?: Errores
  /** Error que no es de un campo en particular. */
  general?: ErrorGeneral
  estado: 'inicial' | 'error' | 'exito'
  /** Token (con la hora de carga) que el formulario debe enviar de vuelta. */
  token: string
  valores?: Valores
}

const tipoDeColeccionInteres = {
  patrocinio: 'niveles-patrocinio',
  unete: 'areas',
} as const

/**
 * Áreas publicadas (Únete) o niveles (Patrocínanos) que se pueden elegir. Siempre con control de
 * acceso y sin usuario: nunca aparecen borradores ni áreas en la papelera.
 */
export async function cargarOpciones(
  payload: Payload,
  tipo: TipoFormulario,
  idioma: Idioma,
): Promise<(OpcionInteres & { etiqueta: string })[]> {
  const coleccion = tipoDeColeccionInteres[tipo]
  const consultar = (locale: Idioma) =>
    payload.find({
      collection: coleccion,
      depth: 0,
      fallbackLocale: 'es',
      limit: 200,
      locale,
      overrideAccess: false,
      pagination: false,
      select: { nombre: true },
      sort: 'orden',
    })
  const [enEspanol, enIdioma] = await Promise.all([
    consultar('es'),
    idioma === 'es' ? Promise.resolve(null) : consultar(idioma),
  ])
  const nombresIdioma = new Map<number, string>(
    ((enIdioma ?? enEspanol).docs as { id: number; nombre?: string | null }[]).map((d) => [
      d.id,
      d.nombre ?? '',
    ]),
  )
  return (enEspanol.docs as { id: number; nombre?: string | null }[])
    .filter((d) => d.nombre)
    .map((d) => ({
      etiqueta: nombresIdioma.get(d.id) || (d.nombre as string),
      guardado: d.nombre as string,
      valor: String(d.id),
    }))
}

export type EntradaEnvio = {
  ahora?: number
  /** Campos del formulario (ya convertidos de FormData a objeto). */
  campos: Record<string, unknown>
  idioma: Idioma
  /** IP del visitante si se conoce (ver TRUSTED_PROXY_HEADER). No se guarda. */
  ip: string | null
  limitadores: Limitadores
  payload: Payload
  secreto: string
  tipo: TipoFormulario
  /** Token nuevo para devolver al formulario. */
  tokenNuevo: () => string
}

/** Resultado "bueno" que no guarda nada (campo trampa lleno): al robot no se le dice que falló. */
const exitoSilencioso = (token: string): EstadoFormulario => ({ estado: 'exito', token })

export async function procesarEnvio(e: EntradaEnvio): Promise<EstadoFormulario> {
  const ahora = e.ahora ?? Date.now()
  const tokenRecibido = typeof e.campos.token === 'string' ? e.campos.token : ''
  const falla = (general: ErrorGeneral, token = tokenRecibido): EstadoFormulario => ({
    estado: 'error',
    general,
    token,
    valores: valoresDe(e.campos),
  })

  if (!permitirIntento(e.limitadores, e.ip, e.secreto, ahora)) return falla('limite')

  // Campo trampa: solo un programa lo llena. Se responde como si todo hubiera salido bien.
  if (typeof e.campos[campoTrampa] === 'string' && e.campos[campoTrampa] !== '') {
    return exitoSilencioso(e.tokenNuevo())
  }

  const token = verificarToken(tokenRecibido, e.tipo, e.secreto, ahora)
  if (!token.ok) {
    if (token.motivo === 'rapido') return falla('rapido')
    // Token falso o vencido: se entrega uno nuevo para que la persona reenvíe sin perder lo escrito.
    return falla(token.motivo === 'caducado' ? 'caducado' : 'token', e.tokenNuevo())
  }

  const opciones = await cargarOpciones(e.payload, e.tipo, e.idioma)
  const resultado = validarFormulario(e.tipo, e.campos, opciones)
  if (!resultado.ok) {
    return { errores: resultado.errores, estado: 'error', token: tokenRecibido, valores: resultado.valores }
  }

  const huella = huellaMarca(token.marca)
  const { datos } = resultado
  const resumen = `${e.tipo === 'unete' ? 'Únete' : 'Patrocinio'} · ${datos.organizacion ?? datos.nombre}`.slice(0, 200)
  try {
    // Un envío repetido (doble clic, recarga del navegador) comparte la marca del token: no se duplica.
    const previo = await e.payload.count({
      collection: 'mensajes',
      overrideAccess: true,
      where: { huellaEnvio: { equals: huella } },
    })
    if (previo.totalDocs === 0) {
      await e.payload.create({
        collection: 'mensajes',
        data: {
          correo: datos.correo,
          estado: 'nuevo',
          huellaEnvio: huella,
          idioma: e.idioma,
          interes: datos.interes,
          mensaje: datos.mensaje,
          nombre: datos.nombre,
          organizacion: datos.organizacion,
          tipo: e.tipo,
          titulo: resumen,
        },
        overrideAccess: true,
      })
    }
  } catch (error) {
    // Si dos envíos idénticos llegaron a la vez, el índice único dejó pasar solo uno: es un éxito.
    const duplicado = await e.payload
      .count({ collection: 'mensajes', overrideAccess: true, where: { huellaEnvio: { equals: huella } } })
      .then((r) => r.totalDocs > 0)
      .catch(() => false)
    if (!duplicado) {
      // Sin datos personales en el registro: solo el tipo de error (los textos de error de la base pueden incluir valores).
      e.payload.logger.error({
        codigo: (error as { code?: string })?.code ?? null,
        msg: 'No se pudo guardar un mensaje de formulario',
        nombreError: (error as Error)?.name ?? null,
        tipo: e.tipo,
      })
      return falla('servidor')
    }
  }

  // Éxito: el formulario queda limpio y recibe un token nuevo por si se quiere enviar otro mensaje.
  return { estado: 'exito', token: e.tokenNuevo() }
}

function valoresDe(campos: Record<string, unknown>): Valores {
  const t = (c: string) => (typeof campos[c] === 'string' ? (campos[c] as string).slice(0, 5000) : '')
  return {
    correo: t('correo'),
    interes: t('interes'),
    mensaje: t('mensaje'),
    nombre: t('nombre'),
    organizacion: t('organizacion'),
    privacidad: campos.privacidad === 'on' || campos.privacidad === 'true',
  }
}
