'use client'

import { useState } from 'react'

type Props = {
  id: string
  textos: { abrirEn: string; aviso: string; cargar: string; titulo: string }
  urlOriginal: string
}

/**
 * Video de YouTube sin cargar nada de YouTube hasta que la persona lo pide (modo sin cookies).
 */
export function VideoYouTube({ id, textos, urlOriginal }: Props) {
  const [cargado, setCargado] = useState(false)
  return (
    <div className="video">
      {cargado ? (
        <div className="video__marco">
          <iframe
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={textos.titulo}
          />
        </div>
      ) : (
        <div className="video__previo">
          <p>{textos.aviso}</p>
          <div className="video__acciones">
            <button className="boton" onClick={() => setCargado(true)} type="button">
              {textos.cargar}
            </button>
            <a className="enlace-flecha" href={urlOriginal} rel="noopener noreferrer" target="_blank">
              {textos.abrirEn}
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
