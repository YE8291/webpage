import { metadatosLegal, PaginaLegal } from '../../../../components/PaginaLegal'

type Props = { params: Promise<{ lang: string }> }

export const generateMetadata = (props: Props) => metadatosLegal('terceros', props)

export default function Terceros(props: Props) {
  return <PaginaLegal pagina="terceros" {...props} />
}
