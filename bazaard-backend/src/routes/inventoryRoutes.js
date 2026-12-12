const express = require('express')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()
const LOW_STOCK_THRESHOLD = 10

router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const [products] = await pool.execute(
      'SELECT product_id, category, name, price, quantity, image FROM products WHERE seller_id = ? ORDER BY name',
      [req.seller.sellerId]
    )
    const inventory = products.map((product) => ({
      ...product,
      status: product.quantity === 0 ? 'Out of Stock' : product.quantity <= LOW_STOCK_THRESHOLD ? 'Low Stock' : 'In Stock',
    }))
    return res.json({ lowStockThreshold: LOW_STOCK_THRESHOLD, products: inventory })
  } catch (error) {
    console.error('Inventory fetch error:', error)
    return res.status(500).json({ message: 'Failed to fetch inventory.' })
  }
})

router.put('/:id/stock', async (req, res) => {
  try {
    const productId = Number(req.params.id)
    const quantity = Number(req.body.quantity)
    if (!Number.isInteger(productId) || productId <= 0) return res.status(400).json({ message: 'Invalid product ID.' })
    if (!Number.isInteger(quantity) || quantity < 0) return res.status(400).json({ message: 'Quantity must be zero or a positive whole number.' })

    const [result] = await pool.execute(
      'UPDATE products SET quantity = ? WHERE product_id = ? AND seller_id = ?',
      [quantity, productId, req.seller.sellerId]
    )
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' })

    const [rows] = await pool.execute('SELECT product_id, quantity FROM products WHERE product_id = ?', [productId])
    return res.json({ message: 'Stock updated successfully.', product: rows[0] })
  } catch (error) {
    console.error('Inventory update error:', error)
    return res.status(500).json({ message: 'Failed to update stock.' })
  }
})

module.exports = router
