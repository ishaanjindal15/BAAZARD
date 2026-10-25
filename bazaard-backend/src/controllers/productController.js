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
      return JSON.parse(value)
    } catch (error) {
      return [value]
    }
  }
  return []
}

const normalizeProductPayload = (product) => ({
  id: product.id,
  name: product.name,
  description: product.description || '',
  category: product.category,
  price: Number(product.price),
  stock: Number(product.stock),
  images: parseImages(product.images),
  seller: product.seller_id ? String(product.seller_id) : product.seller,
  salesCount: Number(product.sales_count || 0),
  lowStockThreshold: Number(product.low_stock_threshold || 5),
  createdAt: product.created_at,
  updatedAt: product.updated_at,
})

const getProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12))
    const search = String(req.query.search || '').trim()
    const category = String(req.query.category || '').trim()
    const sortField = ['name', 'category', 'price', 'stock', 'created_at', 'updated_at'].includes(String(req.query.sort || 'created_at')) ? String(req.query.sort || 'created_at') : 'created_at'
    const sortOrder = String(req.query.order || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC'
    const offset = (page - 1) * limit
    const whereClauses = ['seller_id = ?']
    const values = [req.user.id]

    if (search) {
      const term = `%${search.toLowerCase()}%`
      whereClauses.push('(LOWER(name) LIKE ? OR LOWER(category) LIKE ?)')
      values.push(term, term)
    }

    if (category) {
      whereClauses.push('LOWER(category) LIKE ?')
      values.push(`%${category.toLowerCase()}%`)
    }

    const whereClause = `WHERE ${whereClauses.join(' AND ')}`
    const products = await query(
      `SELECT * FROM products ${whereClause} ORDER BY ${sortField} ${sortOrder} LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    )
    const countRows = await query(`SELECT COUNT(*) AS count FROM products ${whereClause}`, values)

    return res.json({
      products: products.map(normalizeProductPayload),
      total: Number(countRows[0]?.count || 0),
      page,
      pages: Math.ceil(Number(countRows[0]?.count || 0) / limit),
      limit,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch products' })
  }
}

const getProductById = async (req, res) => {
  try {
    const rows = await query('SELECT * FROM products WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' })
    }

    return res.json({ product: normalizeProductPayload(rows[0]) })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid product ID' })
  }
}

const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock, images } = req.body
    const result = await query(
      `INSERT INTO products (seller_id, name, description, category, price, stock, images, sales_count, low_stock_threshold)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, String(name).trim(), String(description || '').trim(), String(category).trim(), Number(price), Number(stock), JSON.stringify(Array.isArray(images) ? images : []), 0, 5]
    )
    const rows = await query('SELECT * FROM products WHERE id = ? LIMIT 1', [result.insertId])
    return res.status(201).json({ product: normalizeProductPayload(rows[0]) })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to create product' })
  }
}

const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body }
    delete updates.seller
    delete updates._id
    delete updates.id

    const fields = []
    const values = []
    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`)
      values.push(key === 'images' ? JSON.stringify(Array.isArray(value) ? value : []) : value)
    })

    if (fields.length === 0) {
      const rows = await query('SELECT * FROM products WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
      return res.json({ product: normalizeProductPayload(rows[0]) })
    }

    values.push(req.params.id, req.user.id)
    const result = await query(`UPDATE products SET ${fields.join(', ')} WHERE id = ? AND seller_id = ?`, values)
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const rows = await query('SELECT * FROM products WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
    return res.json({ product: normalizeProductPayload(rows[0]) })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid product update request' })
  }
}

const deleteProduct = async (req, res) => {
  try {
    const result = await query('DELETE FROM products WHERE id = ? AND seller_id = ?', [req.params.id, req.user.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' })
    }

    return res.json({ message: 'Product deleted successfully' })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid product ID' })
  }
}

const updateProductStock = async (req, res) => {
  try {
    const result = await query('UPDATE products SET stock = ? WHERE id = ? AND seller_id = ?', [Number(req.body.stock), req.params.id, req.user.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const rows = await query('SELECT * FROM products WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
    return res.json({ product: normalizeProductPayload(rows[0]) })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid product ID' })
  }
}

const getLowStockProducts = async (req, res) => {
  try {
    const rows = await query('SELECT * FROM products WHERE seller_id = ? AND stock <= 10 ORDER BY stock ASC, name ASC LIMIT 20', [req.user.id])
    return res.json({ products: rows.map(normalizeProductPayload) })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch low stock products' })
  }
}

const generateListing = async (req, res) => {
  try {
    const { generateProductListing } = require('../services/aiService')
    const listing = await generateProductListing(req.file.path)
    return res.json(listing)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to generate product listing' })
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
  getLowStockProducts,
  generateListing,
}
