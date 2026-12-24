'use client'

import { useState } from 'react'

const textos: Record<string, string> = {
  enviado: 'Enviado a tu correo. / Sent to your email.',
  'sin-correo': 'El correo no está configurado (SMTP). / Email is not configured.',
}

/** Sobre el registro de actividad: manda a quien lo pulsa el resumen de los últimos 7 días. */
export function ResumenDePrueba() {
  const [estado, setEstado] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async () => {
    setEnviando(true)
    setEstado('')
    try {
      const r = await fetch('/api/registro-actividad/resumen-de-prueba', { credentials: 'include', method: 'POST' })
      const { resultado } = (await r.json()) as { resultado?: string }
      setEstado(textos[resultado ?? ''] ?? 'No se pudo enviar. / Could not send it.')
    } catch {
      setEstado('No se pudo enviar. / Could not send it.')
    }
    setEnviando(false)
  }

  return (
    <div className="resumen-prueba">
      <button className="btn btn--style-secondary btn--size-small" disabled={enviando} onClick={enviar} type="button">
        Enviarme el resumen de prueba / Send me a test summary
      </button>
      <span role="status">{estado}</span>
    </div>
  )
}
