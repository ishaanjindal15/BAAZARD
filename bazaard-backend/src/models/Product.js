const { connection } = require('../config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

const parseImages = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : [parsed].filter(Boolean)
    } catch (error) {
      return [value]
    }
  }
  return []
}

const normalizeProduct = (product) => ({
  id: product.id,
  sellerId: product.seller_id,
  name: product.name,
  description: product.description || '',
  category: product.category,
  price: Number(product.price),
  stock: Number(product.stock),
  images: parseImages(product.images),
  salesCount: Number(product.sales_count || 0),
  lowStockThreshold: Number(product.low_stock_threshold || 5),
  createdAt: product.created_at,
  updatedAt: product.updated_at,
})

const getProductById = async (id) => {
  const rows = await query('SELECT * FROM products WHERE id = ? LIMIT 1', [id])
  return rows[0] ? normalizeProduct(rows[0]) : null
}

module.exports = { getProductById, normalizeProduct }
