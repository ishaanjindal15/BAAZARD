import request from './api'

export type MarketingListing = {
  title: string
  price: number | null
  currency: string
  website: string
  url: string
  image: string
}

export type MarketingComparison = {
  yourProduct: { id: number; name: string; price: number } | null
  competitors: MarketingListing[]
  summary: { lowest: number | null; highest: number | null; average: number | null; count: number }
}

export type ComparePricesInput = { productId?: string; query?: string }

export function comparePrices({ productId, query }: ComparePricesInput) {
  const params = new URLSearchParams()
  if (productId) params.set('productId', productId)
  if (query) params.set('query', query)
  return request<MarketingComparison>(`/marketing/compare?${params.toString()}`)
}
