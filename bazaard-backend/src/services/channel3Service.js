const CHANNEL3_URL = 'https://api.trychannel3.com/v1/search'

function getText(value) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') return value.name || value.domain || value.url || ''
  return ''
}

function getImage(product) {
  const image = Array.isArray(product.images) ? product.images[0] : product.image
  if (typeof image === 'string') return image
  return image?.cleaned_url || image?.url || ''
}

function simplifyProducts(products) {
  return products.flatMap((product) => {
    const offers = Array.isArray(product.offers) ? product.offers : []
    return offers.map((offer) => {
      const price = offer.price
      const amount = typeof price === 'number' ? price : price?.amount ?? price?.value ?? null
      return {
        title: product.title || product.name || '',
        price: Number.isFinite(Number(amount)) && amount !== null ? Number(amount) : null,
        currency: price?.currency || offer.currency || '',
        website: getText(offer.domain || offer.website || offer.merchant),
        url: getText(offer.url || offer.link),
        image: getImage(product),
      }
    })
  })
}

async function searchProducts(query, limit = 10) {
  if (!process.env.CHANNEL3_API_KEY) {
    throw new Error('CHANNEL3_API_KEY is missing. Add it to the backend environment.')
  }

  const response = await fetch(CHANNEL3_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.CHANNEL3_API_KEY,
    },
    body: JSON.stringify({ query, limit }),
  })

  if (!response.ok) {
    throw new Error(`Channel3 search failed with status ${response.status}.`)
  }

  let data
  try {
    data = await response.json()
  } catch (error) {
    throw new Error('Channel3 returned an invalid response.')
  }

  const products = data.products || data.results || []
  if (!Array.isArray(products)) {
    throw new Error('Channel3 response did not include a product list.')
  }

  return simplifyProducts(products)
}

module.exports = { searchProducts }
