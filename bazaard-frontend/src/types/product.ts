
export type ProductCategory = 'electronics' | 'clothing'

export interface AiListingResponse {
  category: ProductCategory
  productName: string
  brand: string
  model?: string
  description: string
  attributes: Record<string, string>
}

export interface ProductDraft {
  product_id?: number
  seller_id: number
  category: ProductCategory
  name: string
  description: string
  price: number
  quantity: number
  image: string
  attributes: Record<string, string>
}

export interface ProductRow {
  product_id: number
  seller_id: number
  category: ProductCategory
  name: string
  description: string
  price: number
  quantity: number
  image: string
  attributes: Record<string, string>
  created_at: string
  updated_at: string
}
