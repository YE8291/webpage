import config from '@payload-config'
import { getPayload } from 'payload'

import { retornoAcceso } from '../../../../lib/accesoGoogle'

export const dynamic = 'force-dynamic'

export const GET = (request: Request) => retornoAcceso(request, () => getPayload({ config }))
