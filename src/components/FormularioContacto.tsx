'use client'

import { useActionState, useEffect, useRef } from 'react'

import type { Formularios } from '../i18n/diccionario'
import type { EstadoFormulario } from '../lib/envios'
import { campoTrampa, limites, type CampoFormulario, type TipoFormulario } from '../lib/formularios'

type Props = {
  accion: (previo: EstadoFormulario, datos: FormData) => Promise<EstadoFormulario>
  idioma: 'es' | 'en'
  /** Áreas (Únete) o niveles (Patrocínanos) que se pueden elegir. */
  opciones: { etiqueta: string; valor: string }[]
  /** Ruta de la página, para volver a mostrar el formulario vacío. */
  ruta: string
  rutaPrivacidad: string
  textos: Formularios
  tipo: TipoFormulario
  token: string
}

/**
 * Formulario de Únete o Patrocínanos. Es un formulario HTML normal enviado a una acción del
 * servidor: sin JavaScript también funciona (la página se vuelve a mostrar con los errores o la
 * confirmación). Con JavaScript se envía sin recargar y el foco pasa al aviso de resultado.
 */
export function FormularioContacto({ accion, idioma, opciones, ruta, rutaPrivacidad, textos, tipo, token }: Props) {
  const [estado, enviar, pendiente] = useActionState<EstadoFormulario, FormData>(accion, {
    estado: 'inicial',
    token,
  })
  const avisoRef = useRef<HTMLDivElement>(null)
  const t = textos
  const propios = tipo === 'unete' ? t.unete : t.patrocinio
  const errores = estado.errores ?? {}
  const valores = estado.valores

  // Con JavaScript, al recibir errores o la confirmación el foco pasa al aviso para que
  // un lector de pantalla lo anuncie y se vea sin desplazarse.
  useEffect(() => {
    if (estado.estado !== 'inicial') avisoRef.current?.focus()
  }, [estado])

  if (estado.estado === 'exito') {
    return (
      <div className="formulario-aviso formulario-aviso--exito" ref={avisoRef} role="status" tabIndex={-1}>
        <h2>{t.exitoTitulo}</h2>
        <p>{t.exitoTexto}</p>
        <p>
          {/* Enlace normal (recarga completa): así el formulario vuelve a aparecer vacío, con o sin JavaScript. */}
          <a className="boton" href={ruta}>
            {t.exitoOtro}
          </a>
        </p>
      </div>
    )
  }

  const mensajeError = (campo: CampoFormulario): string | null => {
    const codigo = errores[campo]
    return codigo ? t.errores[codigo] : null
  }
  const marca = (obligatorio: boolean) => (
    <span className="campo__marca">({obligatorio ? t.obligatorio : t.opcional})</span>
  )
  const attrs = (campo: CampoFormulario, ayuda?: boolean) => {
    const ids = [ayuda ? `ayuda-${campo}` : null, errores[campo] ? `error-${campo}` : null].filter(Boolean)
    return {
      'aria-describedby': ids.length > 0 ? ids.join(' ') : undefined,
      'aria-invalid': errores[campo] ? (true as const) : undefined,
    }
  }
  const aviso = (campo: CampoFormulario) =>
    errores[campo] ? (
      <p className="campo__error" id={`error-${campo}`}>
        <span aria-hidden="true">! </span>
        {mensajeError(campo)}
      </p>
    ) : null

  return (
    <form action={enviar} className="formulario" lang={idioma} noValidate>
      {estado.estado === 'error' ? (
        <div className="formulario-aviso formulario-aviso--error" ref={avisoRef} role="alert" tabIndex={-1}>
          {estado.general ? (
            <p>{t.errores[estado.general]}</p>
          ) : (
            <>
              <p>{t.resumenErrores}</p>
              <ul>
                {(Object.keys(errores) as CampoFormulario[]).map((campo) => (
                  <li key={campo}>
                    <a href={`#campo-${campo}`}>{etiquetaCampo(campo, tipo, t)}</a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
      <input name="token" type="hidden" value={estado.token} />
      <input name="idioma" type="hidden" value={idioma} />

      {/* Campo trampa: las personas no lo ven ni llegan a él con el teclado; un robot suele llenarlo. */}
      <div aria-hidden="true" className="campo-trampa">
        <label>
          No llenar / Leave empty
          <input autoComplete="off" name={campoTrampa} tabIndex={-1} type="text" />
        </label>
      </div>

      {tipo === 'patrocinio' ? (
        <div className="campo">
          <label htmlFor="campo-organizacion">
            {t.patrocinio.organizacion} {marca(true)}
          </label>
          <input
            autoComplete="organization"
            defaultValue={valores?.organizacion}
            id="campo-organizacion"
            maxLength={limites.organizacion}
            name="organizacion"
            type="text"
            {...attrs('organizacion')}
          />
          {aviso('organizacion')}
        </div>
      ) : null}

      <div className="campo">
        <label htmlFor="campo-nombre">
          {tipo === 'unete' ? t.unete.nombre : t.patrocinio.contacto} {marca(true)}
        </label>
        <input
          autoComplete="name"
          defaultValue={valores?.nombre}
          id="campo-nombre"
          maxLength={limites.nombre}
          name="nombre"
          type="text"
          {...attrs('nombre')}
        />
        {aviso('nombre')}
      </div>

      <div className="campo">
        <label htmlFor="campo-correo">
          {t.correo} {marca(true)}
        </label>
        <p className="campo__ayuda" id="ayuda-correo">
          {t.correoAyuda}
        </p>
        <input
          autoComplete="email"
          defaultValue={valores?.correo}
          id="campo-correo"
          inputMode="email"
          maxLength={limites.correo}
          name="correo"
          type="email"
          {...attrs('correo', true)}
        />
        {aviso('correo')}
      </div>

      <div className="campo">
        <label htmlFor="campo-interes">
          {propios.interes} {marca(false)}
        </label>
        <p className="campo__ayuda" id="ayuda-interes">
          {propios.interesAyuda}
        </p>
        <select
          defaultValue={valores?.interes ?? ''}
          id="campo-interes"
          name="interes"
          {...attrs('interes', true)}
        >
          <option value="">{tipo === 'unete' ? t.interesAunNoSe : t.patrocinio.sinPreferencia}</option>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.etiqueta}
            </option>
          ))}
        </select>
        {aviso('interes')}
      </div>

      <div className="campo">
        <label htmlFor="campo-mensaje">
          {propios.mensaje} {marca(true)}
        </label>
        <p className="campo__ayuda" id="ayuda-mensaje">
          {propios.mensajeAyuda}
        </p>
        <textarea
          defaultValue={valores?.mensaje}
          id="campo-mensaje"
          maxLength={limites.mensaje}
          name="mensaje"
          rows={6}
          {...attrs('mensaje', true)}
        />
        {aviso('mensaje')}
      </div>

      <div className="campo campo--casilla">
        <div className="casilla">
          <input
            defaultChecked={valores?.privacidad}
            id="campo-privacidad"
            name="privacidad"
            type="checkbox"
            {...attrs('privacidad')}
          />
          <label htmlFor="campo-privacidad">
            {t.avisoCasilla}{' '}
            <a href={rutaPrivacidad} rel="noopener noreferrer" target="_blank">
              {t.avisoEnlace}
              <span className="sr-only"> {t.avisoAbre}</span>
            </a>{' '}
            {marca(true)}
          </label>
        </div>
        {aviso('privacidad')}
      </div>

      {tipo === 'unete' ? <p className="campo__ayuda formulario__nota">{t.unete.privacidadMenores}</p> : null}

      <p>
        <button className="boton" disabled={pendiente} type="submit">
          {pendiente ? t.enviando : t.enviar}
        </button>
      </p>
    </form>
  )
}

function etiquetaCampo(campo: CampoFormulario, tipo: TipoFormulario, t: Formularios): string {
  switch (campo) {
    case 'nombre':
      return tipo === 'unete' ? t.unete.nombre : t.patrocinio.contacto
    case 'correo':
      return t.correo
    case 'organizacion':
      return t.patrocinio.organizacion
    case 'interes':
      return tipo === 'unete' ? t.unete.interes : t.patrocinio.interes
    case 'mensaje':
      return t.mensaje
    case 'privacidad':
      return `${t.avisoCasilla} ${t.avisoEnlace}`
  }
}
