
import type {
  ProductCategory,
  ProductRow,
} from '../types/product'
import { authRequest } from './auth'

interface CreateProductData {
  category: ProductCategory
  name: string
  description: string
  price: number
  quantity: number
  attributes: Record<string, string>
  image: File
}

interface CreateProductResponse {
  message: string
  product: ProductRow
}

export async function createProduct(
  product: CreateProductData,
): Promise<ProductRow> {
  const formData = new FormData()

  formData.append('photo', product.image)
  formData.append('category', product.category)
  formData.append('name', product.name)
  formData.append('description', product.description)
  formData.append('price', String(product.price))
  formData.append('quantity', String(product.quantity))
  formData.append('attributes', JSON.stringify(product.attributes))

  const data = await authRequest<CreateProductResponse>('/api/products', { method: 'POST', body: formData })
  return data.product
}

export async function fetchProducts(): Promise<ProductRow[]> {
  const data = await authRequest<{ products: ProductRow[] }>('/api/products')
  return data.products
}
