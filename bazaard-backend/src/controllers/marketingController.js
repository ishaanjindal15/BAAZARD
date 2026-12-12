const { pool } = require('../config/database')
const { searchProducts } = require('../services/serpApiService')

function getSummary(competitors) {
  const prices = competitors.map((item) => item.price).filter((price) => Number.isFinite(price))
  if (prices.length === 0) return { lowest: null, highest: null, average: null, count: 0 }

  const total = prices.reduce((sum, price) => sum + price, 0)
  return {
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
    average: total / prices.length,
    count: prices.length,
  }
}

async function comparePrices(req, res) {
  const productId = String(req.query.productId || '').trim()
  let searchQuery = String(req.query.query || '').trim()
  let yourProduct = null

  if (productId) {
    try {
      const [rows] = await pool.execute(
        'SELECT product_id, name, price FROM products WHERE product_id = ? AND seller_id = ? LIMIT 1',
        [productId, req.seller.sellerId]
      )
      if (rows.length === 0) return res.status(404).json({ message: 'Product not found' })

      const product = rows[0]
      searchQuery = product.name
      yourProduct = { id: product.product_id, name: product.name, price: Number(product.price) }
    } catch (error) {
      return res.status(500).json({ message: 'Unable to load your product' })
    }
  }

  if (!searchQuery) {
    return res.status(400).json({ message: 'Provide a productId or a non-empty query' })
  }

  try {
    const competitors = await searchProducts(searchQuery, 10)
    return res.json({ yourProduct, competitors, summary: getSummary(competitors) })
  } catch (error) {
    return res.status(502).json({ message: error.message || 'Unable to compare prices' })
  }
}

module.exports = { comparePrices }
