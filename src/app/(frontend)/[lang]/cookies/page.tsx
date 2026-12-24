import { metadatosLegal, PaginaLegal } from '../../../../components/PaginaLegal'

type Props = { params: Promise<{ lang: string }> }

export const generateMetadata = (props: Props) => metadatosLegal('cookies', props)

export default function Cookies(props: Props) {
  return <PaginaLegal pagina="cookies" {...props} />
}
