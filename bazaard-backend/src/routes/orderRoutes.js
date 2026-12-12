const express = require('express')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const sellerId = req.seller.sellerId
    const [orders] = await pool.execute(
      `SELECT DISTINCT o.order_id, o.order_number, o.customer_id, o.status, o.payment_status,
              o.total_amount, o.created_at, c.name AS customer_name, c.email AS customer_email
       FROM orders o JOIN customers c ON c.customer_id = o.customer_id
       JOIN order_items oi ON oi.order_id = o.order_id
       WHERE oi.seller_id = ? ORDER BY o.created_at DESC`,
      [sellerId]
    )
    if (!orders.length) {
      return res.json({ orders: [], stats: { total: 0, pending: 0, processing: 0, delivered: 0, cancelled: 0, revenue: 0 } })
    }

    const ids = orders.map((order) => order.order_id)
    const placeholders = ids.map(() => '?').join(',')
    const [items] = await pool.execute(
      `SELECT oi.order_item_id, oi.order_id, oi.product_id, oi.product_name, oi.quantity,
              oi.unit_price, oi.total_price, oi.fulfillment_status
       FROM order_items oi WHERE oi.seller_id = ? AND oi.order_id IN (${placeholders})`,
      [sellerId, ...ids]
    )
    const result = orders.map((order) => ({ ...order, items: items.filter((item) => item.order_id === order.order_id) }))
    const stats = {
      total: result.length,
      pending: result.filter((order) => order.status === 'Pending').length,
      processing: result.filter((order) => order.status === 'Processing' || order.status === 'Shipped').length,
      delivered: result.filter((order) => order.status === 'Delivered').length,
      cancelled: result.filter((order) => order.status === 'Cancelled').length,
      revenue: result.filter((order) => order.payment_status === 'Paid').reduce((sum, order) => sum + Number(order.total_amount || 0), 0),
    }
    return res.json({ orders: result, stats })
  } catch (error) {
    console.error('Order fetch error:', error)
    return res.status(500).json({ message: 'Failed to fetch orders.' })
  }
})

router.put('/:id/status', async (req, res) => {
  const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
  const orderId = Number(req.params.id)
  const status = req.body.status
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid order status.' })

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [owned] = await connection.execute(
      'SELECT 1 FROM order_items WHERE order_id = ? AND seller_id = ? LIMIT 1',
      [orderId, req.seller.sellerId]
    )
    if (!owned.length) {
      await connection.rollback()
      return res.status(404).json({ message: 'Order not found.' })
    }
    await connection.execute('UPDATE orders SET status = ? WHERE order_id = ?', [status, orderId])
    await connection.execute('UPDATE order_items SET fulfillment_status = ? WHERE order_id = ? AND seller_id = ?', [status, orderId, req.seller.sellerId])
    await connection.commit()
    return res.json({ message: 'Order status updated successfully.' })
  } catch (error) {
    await connection.rollback()
    console.error('Order status update error:', error)
    return res.status(500).json({ message: 'Failed to update order status.' })
  } finally {
    connection.release()
  }
})

module.exports = router
