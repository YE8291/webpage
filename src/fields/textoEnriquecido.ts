import {
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { RichTextField } from 'payload'

import { t } from './etiquetas'
import { validarURL } from './url'

// Conjunto pequeño y seguro: párrafos, títulos h2-h4, negrita, cursiva, listas y enlaces web.
// Los enlaces solo aceptan http/https (sin enlaces internos ni subida de archivos).
export const editorTexto = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature({
      disableAutoLinks: true,
      enabledCollections: [],
      fields: ({ defaultFields }) =>
        defaultFields.map((campo) =>
          campo.type === 'text' && campo.name === 'url'
            ? ({ ...campo, validate: validarURL } as typeof campo)
            : campo,
        ),
    }),
    FixedToolbarFeature(),
  ],
})

type Opciones = {
  descripcion?: { en: string; es: string }
  etiqueta: { en: string; es: string }
  name: string
  required?: boolean
}

export const campoTextoEnriquecido = ({
  descripcion,
  etiqueta,
  name,
  required,
}: Opciones): RichTextField => ({
  name,
  type: 'richText',
  admin: {
    description:
      descripcion ??
      t(
        'Texto con formato: títulos, negrita, cursiva, listas y enlaces.',
        'Formatted text: headings, bold, italic, lists and links.',
      ),
  },
  editor: editorTexto,
  label: etiqueta,
  localized: true,
  required,
})
