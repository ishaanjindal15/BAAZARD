const SERPAPI_URL = 'https://serpapi.com/search.json'

function getPrice(result) {
  const extractedPrice = Number(result.extracted_price)
  if (result.extracted_price !== null && result.extracted_price !== '' && Number.isFinite(extractedPrice)) {
    return extractedPrice
  }

  if (typeof result.price !== 'string' || /[-–—]/.test(result.price)) return null
  const parsedPrice = Number(result.price.replace(/[^\d.,]/g, '').replace(/,/g, ''))
  return Number.isFinite(parsedPrice) ? parsedPrice : null
}

function getWebsite(result) {
  if (typeof result.source === 'string' && result.source.trim()) return result.source.trim()

  const link = result.link || result.product_link
  if (typeof link !== 'string') return 'Unknown retailer'

  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return 'Unknown retailer'
  }
}

async function searchProducts(query, limit = 10) {
  if (!process.env.SERPAPI_API_KEY) {
    throw new Error('SERPAPI_API_KEY is missing. Add your SerpApi key to the backend .env file.')
  }

  const params = new URLSearchParams({
    engine: 'google_shopping',
    q: query,
    gl: 'in',
    hl: 'en',
    google_domain: 'google.co.in',
    api_key: process.env.SERPAPI_API_KEY,
  })

  const response = await fetch(`${SERPAPI_URL}?${params}`)
  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('SerpApi returned an invalid response.')
  }

  if (!data || typeof data !== 'object') {
    throw new Error('SerpApi returned an invalid response.')
  }

  if (!response.ok || data.error) {
    const detail = typeof data.error === 'string' ? data.error : `HTTP ${response.status}`
    throw new Error(`SerpApi shopping search failed: ${detail}`)
  }

  const results = data.shopping_results || []
  if (!Array.isArray(results)) {
    throw new Error('SerpApi response did not include shopping results.')
  }
  if (results.some((result) => !result || typeof result !== 'object')) {
    throw new Error('SerpApi returned a malformed shopping result.')
  }

  return results.slice(0, limit).map((result) => ({
    title: result.title || '',
    price: getPrice(result),
    currency: 'INR',
    website: getWebsite(result),
    url: result.link || result.product_link || '',
    image: result.thumbnail || '',
  }))
}

module.exports = { searchProducts }
