import request from './api'
import type { Product, ProductListResponse } from '../types/product'

const RESOURCE = '/products'

export const getProducts = async (params: Record<string, string | number | undefined> = {}) => {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value))
    }
  })

  const suffix = query.toString() ? `?${query.toString()}` : ''
  return request<ProductListResponse>(`${RESOURCE}${suffix}`)
}

export const getProductById = (id: string) => request<{ product: Product }>(`${RESOURCE}/${id}`)

export const createProduct = (payload: Partial<Product>) => request<{ product: Product }>(RESOURCE, { method: 'POST', body: payload })

export const updateProduct = (id: string, payload: Partial<Product>) => request<{ product: Product }>(`${RESOURCE}/${id}`, { method: 'PUT', body: payload })

export const deleteProduct = (id: string) => request<{ message: string }>(`${RESOURCE}/${id}`, { method: 'DELETE' })

export const updateProductStock = (id: string, stock: number) => request<{ product: Product }>(`${RESOURCE}/${id}/stock`, { method: 'PATCH', body: { stock } })

export const getLowStockProducts = () => request<{ products: Product[] }>(`${RESOURCE}/low-stock`)
