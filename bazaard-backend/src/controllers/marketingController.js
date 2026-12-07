const { connection } = require('../config/database')
const { searchProducts } = require('../services/channel3Service')

const queryRows = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, rows) => {
    if (error) return reject(error)
    resolve(rows)
  })
})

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
      const rows = await queryRows(
        'SELECT id, name, price FROM products WHERE id = ? AND seller_id = ? LIMIT 1',
        [productId, req.user.id]
      )
      if (rows.length === 0) return res.status(404).json({ message: 'Product not found' })

      const product = rows[0]
      searchQuery = product.name
      yourProduct = { id: product.id, name: product.name, price: Number(product.price) }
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
