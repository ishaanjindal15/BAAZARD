
import type {
  AiListingResponse,
  ProductCategory,
} from '../types/product'
import { authRequest } from './auth'

export async function generateProductListing(
  image: File,
  category: ProductCategory,
  description: string,
): Promise<AiListingResponse> {
  const formData = new FormData()

  formData.append('photo', image)
  formData.append('category', category)
  formData.append('description', description)

  return authRequest('/api/products/generate-listing', {
    method: 'POST',
    body: formData,
  }) as Promise<AiListingResponse>
}
