const assert = require('node:assert/strict')
const { afterEach, test } = require('node:test')
const { searchProducts } = require('../src/services/serpApiService')

const originalApiKey = process.env.SERPAPI_API_KEY
const originalFetch = global.fetch

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.SERPAPI_API_KEY
  } else {
    process.env.SERPAPI_API_KEY = originalApiKey
  }
  global.fetch = originalFetch
})

test('returns marketplace listings beyond the first ten Google Shopping results', async () => {
  process.env.SERPAPI_API_KEY = 'test-key'
  const shoppingResults = Array.from({ length: 40 }, (_, index) => ({
    title: `Product ${index + 1}`,
    source: index === 11 ? 'Amazon.in' : index === 32 ? 'Flipkart' : 'Other retailer',
    extracted_price: 100 + index,
    link: `https://example.com/product-${index + 1}`,
  }))
  let requestUrl
  global.fetch = async (url) => {
    requestUrl = new URL(url)
    return { ok: true, json: async () => ({ shopping_results: shoppingResults }) }
  }

  const listings = await searchProducts('wireless earbuds')

  assert.equal(listings.length, 40)
  assert.equal(listings[11].website, 'Amazon.in')
  assert.equal(listings[32].website, 'Flipkart')
  assert.equal(requestUrl.searchParams.get('engine'), 'google_shopping')
  assert.equal(requestUrl.searchParams.get('q'), 'wireless earbuds')
  assert.equal(requestUrl.searchParams.get('gl'), 'in')
})
