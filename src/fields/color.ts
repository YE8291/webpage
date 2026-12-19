import type { TextField } from 'payload'

const colorHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

type Opciones = {
  descripcion: { en: string; es: string }
  etiqueta: { en: string; es: string }
  name: string
  ejemplo: string
  defaultValue?: string
  sidebar?: boolean
}

export const campoColor = ({
  defaultValue,
  descripcion,
  ejemplo,
  etiqueta,
  name,
  sidebar,
}: Opciones): TextField => ({
  name,
  type: 'text',
  admin: {
    description: descripcion,
    placeholder: ejemplo,
    ...(sidebar ? { position: 'sidebar' as const } : {}),
  },
  defaultValue,
  label: etiqueta,
  validate: (valor: string | null | undefined) =>
    !valor || colorHex.test(valor)
      ? true
      : `Escribe un color hexadecimal como ${ejemplo}. / Enter a hexadecimal colour such as ${ejemplo}.`,
})
