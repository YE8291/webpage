export const roles = [
  { label: { es: 'Administrador', en: 'Administrator' }, value: 'admin' },
  { label: { es: 'Editor', en: 'Editor' }, value: 'editor' },
  { label: { es: 'Colaborador', en: 'Contributor' }, value: 'colaborador' },
] as const

export type Rol = (typeof roles)[number]['value']

export const rolPorDefecto: Rol = 'colaborador'
