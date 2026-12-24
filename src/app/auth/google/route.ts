import { iniciarAcceso } from '../../../lib/accesoGoogle'

export const dynamic = 'force-dynamic'

export const GET = (request: Request) => iniciarAcceso(request)
