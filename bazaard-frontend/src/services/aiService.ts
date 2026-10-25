import request from './api'

export const generateProductListing = async (file: File) => {
  const formData = new FormData()
  formData.append('photo', file)

  return request<{ name?: string; category?: string; description?: string; dimensions?: string }>(
    '/products/generate-listing',
    {
      method: 'POST',
      body: formData,
    }
  )
}
