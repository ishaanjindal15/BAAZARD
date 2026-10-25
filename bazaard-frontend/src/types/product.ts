export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export interface Product {
  id?: string
  _id?: string
  name: string
  description?: string
  category: string
  price: number | string
  stock: number
  images?: string[]
  dimensions?: string
  seller?: string
  salesCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface ProductListResponse {
  products: Product[]
  total: number
  page: number
  pages: number
  limit: number
}
