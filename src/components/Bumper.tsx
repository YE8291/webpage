// La firma visual del sitio: el número del equipo como en el bumper de un robot FRC.
// Barra larga, redondeada y sólida, con números muy anchos y pesados.
// Se usa solo en la portada (grande) y en el encabezado (pequeño, como logotipo de texto).

type Props = {
  etiqueta: string
  numero: number | string
  tamano: 'grande' | 'pequeno'
}

export function Bumper({ etiqueta, numero, tamano }: Props) {
  return (
    <span aria-label={etiqueta} className={`bumper bumper--${tamano}`} role="img">
      <span aria-hidden="true" className="bumper__numero">
        {numero}
      </span>
    </span>
  )
}
