import { notFound } from 'next/navigation'

import { PaginaFormulario } from '../../../../components/PaginaFormulario'
import { esIdioma, textos } from '../../../../i18n/diccionario'
import { metadatosPagina } from '../../../../lib/metadatos'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) return {}
  const t = textos(lang).formularios.patrocinio
  return metadatosPagina({
    camino: '/patrocinanos',
    descripcion: t.metaDescripcion,
    idioma: lang,
    titulo: t.titulo,
  })
}

export default async function Pagina({ params }: Props) {
  const { lang } = await params
  if (!esIdioma(lang)) notFound()
  return <PaginaFormulario idioma={lang} tipo="patrocinio" />
}
