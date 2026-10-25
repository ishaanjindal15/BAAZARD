import request from './api'
import type { Order, OrderListResponse, OrderStatus } from '../types/order'

const RESOURCE = '/orders'

export const getOrders = async (params: Record<string, string | number | undefined> = {}) => {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value))
    }
  })

  const suffix = query.toString() ? `?${query.toString()}` : ''
  return request<OrderListResponse>(`${RESOURCE}${suffix}`)
}

export const getOrderById = (id: string) => request<{ order: Order }>(`${RESOURCE}/${id}`)

export const createOrder = (payload: Partial<Order>) => request<{ order: Order }>(RESOURCE, { method: 'POST', body: payload })

export const updateOrderStatus = (id: string, status: OrderStatus) => request<{ order: Order }>(`${RESOURCE}/${id}/status`, { method: 'PATCH', body: { status } })
