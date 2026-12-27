import { apiPaths } from '@/contracts/http'
import { createOrderRequestSchema, orderSchema } from '@/contracts/orders'
import type { MockRuntime } from '../../runtime'
import { apiError, contractJson, toFieldErrors } from '../../network/responses'
import { bearerToken, findSession, sessionError } from '../identity/handlers'
import { createOrder } from './service'

export function checkoutHandlers({ db, route }: MockRuntime) {
  return [
    route('POST', apiPaths.orders, async ({ request }) => {
      const auth = db.read((state) => findSession(state, bearerToken(request)))
      if (auth.status !== 'active') return sessionError(auth.status)

      const idempotencyKey = request.headers.get('Idempotency-Key')
      if (!idempotencyKey) {
        return apiError(422, 'VALIDATION_FAILED', 'Idempotency-Key header is required')
      }
      const body = createOrderRequestSchema.safeParse(await request.json().catch(() => null))
      if (!body.success) {
        return apiError(422, 'VALIDATION_FAILED', 'Invalid order', toFieldErrors(body.error))
      }

      const result = db.write((draft) =>
        createOrder(draft, { userId: auth.user.id, idempotencyKey, ...body.data }),
      )
      if (result.status === 'refused') {
        const httpStatus = result.code === 'VALIDATION_FAILED' ? 422 : 409
        return apiError(httpStatus, result.code, result.message)
      }
      const { id, status, version } = result.order
      return contractJson(
        orderSchema,
        { id, status, version, receipt: null, rejectionReason: null },
        { status: result.status === 'created' ? 201 : 200 },
      )
    }),
  ]
}
