import { apiPaths } from '@/contracts/http'
import { orderSchema, type CreateOrderRequest } from '@/contracts/orders'
import { apiRequest } from '@/shared/http'

export function createOrder(body: CreateOrderRequest, idempotencyKey: string) {
  return apiRequest(orderSchema, {
    method: 'POST',
    url: apiPaths.orders,
    data: body,
    headers: { 'Idempotency-Key': idempotencyKey },
  })
}
