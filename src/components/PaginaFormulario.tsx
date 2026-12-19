import config from '@payload-config'
import { getPayload } from 'payload'

import { env } from '../env'
import { textos, type Idioma } from '../i18n/diccionario'
import { crearToken } from '../lib/antispam'
import { cargarOpciones } from '../lib/envios'
import { enviarPatrocinio, enviarUnete } from '../lib/accionesFormulario'
import type { TipoFormulario } from '../lib/formularios'
import { ruta } from '../lib/url'
import { FormularioContacto } from './FormularioContacto'

/** Página completa de Únete o Patrocínanos: encabezado y formulario. */
export async function PaginaFormulario({ idioma, tipo }: { idioma: Idioma; tipo: TipoFormulario }) {
  const t = textos(idioma).formularios
  const propios = tipo === 'unete' ? t.unete : t.patrocinio
  const payload = await getPayload({ config })
  const opciones = await cargarOpciones(payload, tipo, idioma)
  const camino = tipo === 'unete' ? 'unete' : 'patrocinanos'

  return (
    <>
      <header className="pagina-cabeza">
        <div className="contenedor">
          <h1>{propios.titulo}</h1>
          <p className="lead">{propios.intro}</p>
        </div>
      </header>
      <section aria-label={propios.titulo} className="seccion">
        <div className="contenedor">
          <div className="columna-angosta">
            <FormularioContacto
              accion={tipo === 'unete' ? enviarUnete : enviarPatrocinio}
              idioma={idioma}
              opciones={opciones.map((o) => ({ etiqueta: o.etiqueta, valor: o.valor }))}
              ruta={ruta(idioma, camino)}
              rutaPrivacidad={ruta(idioma, 'privacidad')}
              textos={t}
              tipo={tipo}
              token={crearToken(tipo, env.payloadSecret)}
            />
          </div>
        </div>
      </section>
    </>
  )
}
