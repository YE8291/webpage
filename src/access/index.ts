import type { Access, PayloadRequest } from 'payload'

export const isAdmin = ({ req }: { req: PayloadRequest }): boolean => req.user?.rol === 'admin'

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.rol === 'admin') return true
  return { id: { equals: user.id } }
}
