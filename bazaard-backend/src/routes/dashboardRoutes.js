const express = require('express')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const sellerId = req.seller.sellerId
    const [[productStats]] = await pool.execute(
      `SELECT COUNT(*) AS totalProducts,
              SUM(CASE WHEN quantity <= 10 THEN 1 ELSE 0 END) AS lowStock
       FROM products WHERE seller_id = ?`,
      [sellerId]
    )
    const [[orderStats]] = await pool.execute(
      `SELECT COUNT(DISTINCT o.order_id) AS totalOrders,
              SUM(CASE WHEN o.status = 'Pending' THEN 1 ELSE 0 END) AS pendingOrders,
              SUM(CASE WHEN o.status = 'Delivered' THEN 1 ELSE 0 END) AS deliveredOrders,
              COALESCE(SUM(CASE WHEN o.payment_status = 'Paid' THEN o.total_amount ELSE 0 END), 0) AS totalRevenue
       FROM orders o JOIN order_items oi ON oi.order_id = o.order_id
       WHERE oi.seller_id = ?`,
      [sellerId]
    )
    const [recentOrders] = await pool.execute(
      `SELECT DISTINCT o.order_id, o.order_number, o.status, o.total_amount, o.created_at
       FROM orders o JOIN order_items oi ON oi.order_id = o.order_id
       WHERE oi.seller_id = ? ORDER BY o.created_at DESC LIMIT 5`,
      [sellerId]
    )
    const [topProducts] = await pool.execute(
      `SELECT oi.product_name AS name, oi.product_id, SUM(oi.quantity) AS sold,
              MAX(oi.unit_price) AS price
       FROM order_items oi WHERE oi.seller_id = ?
       GROUP BY oi.product_id, oi.product_name ORDER BY sold DESC LIMIT 5`,
      [sellerId]
    )
    const [salesTrend] = await pool.execute(
      `SELECT DATE(o.created_at) AS date,
              COALESCE(SUM(CASE WHEN o.payment_status = 'Paid' THEN o.total_amount ELSE 0 END), 0) AS revenue,
              COUNT(DISTINCT o.order_id) AS orders
       FROM orders o JOIN order_items oi ON oi.order_id = o.order_id
       WHERE oi.seller_id = ? AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY DATE(o.created_at) ORDER BY date`,
      [sellerId]
    )
    const [inventoryAlerts] = await pool.execute(
      'SELECT product_id, name, quantity FROM products WHERE seller_id = ? AND quantity <= 10 ORDER BY quantity, name',
      [sellerId]
    )
    return res.json({ productStats, orderStats, recentOrders, topProducts, salesTrend, inventoryAlerts })
  } catch (error) {
    console.error('Dashboard fetch error:', error)
    return res.status(500).json({ message: 'Failed to fetch dashboard data.' })
  }
})

module.exports = router
