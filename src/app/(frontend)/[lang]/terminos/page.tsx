import { metadatosLegal, PaginaLegal } from '../../../../components/PaginaLegal'

type Props = { params: Promise<{ lang: string }> }

export const generateMetadata = (props: Props) => metadatosLegal('terminos', props)

export default function Terminos(props: Props) {
  return <PaginaLegal pagina="terminos" {...props} />
}
