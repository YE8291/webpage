// Tareas periódicas dentro del proceso del sitio: resumen semanal y purga del registro.

import config from '@payload-config'
import { getPayload } from 'payload'

import { purgarActividad } from './actividad'
import { revisarResumen } from './resumen'

const cadaMs = 60 * 1000
const purgaCadaMs = 6 * 60 * 60 * 1000

const global_ = globalThis as typeof globalThis & { __tareas?: ReturnType<typeof setInterval> }

export function iniciarTareas(): void {
  if (global_.__tareas) return
  let ultimaPurga = 0
  const revisar = async () => {
    try {
      const payload = await getPayload({ config })
      if (Date.now() - ultimaPurga >= purgaCadaMs) {
        await purgarActividad(payload)
        ultimaPurga = Date.now()
      }
      await revisarResumen(payload)
    } catch (error) {
      console.error(`No se pudieron revisar las tareas programadas (${(error as Error)?.name ?? 'error'}).`)
    }
  }
  global_.__tareas = setInterval(revisar, cadaMs)
  global_.__tareas.unref?.()
  void revisar()
}
