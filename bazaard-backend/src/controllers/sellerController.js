const { connection } = require('../config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

const toCurrency = (value) => Number(value || 0)

const parseImages = (value) => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : [parsed].filter(Boolean)
  } catch (error) {
    return [value]
  }
}

const getDashboardMetrics = async (req, res) => {
  try {
    const sellerId = req.user.id

    const productCountRows = await query('SELECT COUNT(*) AS count FROM products WHERE seller_id = ?', [sellerId])
    const orderCountRows = await query('SELECT COUNT(*) AS count FROM orders WHERE seller_id = ?', [sellerId])
    const revenueRows = await query('SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE seller_id = ?', [sellerId])
    const lowStockRows = await query(
      'SELECT * FROM products WHERE seller_id = ? AND stock <= 10 ORDER BY stock ASC, name ASC LIMIT 5',
      [sellerId]
    )
    const topProductRows = await query(
      'SELECT * FROM products WHERE seller_id = ? ORDER BY sales_count DESC, stock DESC LIMIT 4',
      [sellerId]
    )
    const recentOrderRows = await query(
      'SELECT * FROM orders WHERE seller_id = ? ORDER BY created_at DESC LIMIT 5',
      [sellerId]
    )
    const salesTrendRows = await query(
      `SELECT DATE(created_at) AS day, SUM(total_amount) AS sales
       FROM orders
       WHERE seller_id = ? AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY)
       GROUP BY DATE(created_at)
       ORDER BY day ASC`,
      [sellerId]
    )

    const salesMap = new Map(salesTrendRows.map((entry) => [String(entry.day).slice(0, 10), Number(entry.sales || 0)]))
    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(Date.now() - (6 - index) * 24 * 60 * 60 * 1000)
      const key = date.toISOString().slice(0, 10)

      return {
        date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        sales: salesMap.get(key) || 0,
      }
    })

    return res.json({
      sellerName: req.user.name,
      stats: {
        totalSales: {
          title: 'Total Sales',
          value: `₹${toCurrency(revenueRows[0]?.total || 0).toLocaleString('en-IN')}`,
          change: '0%',
        },
        orders: {
          title: 'Orders',
          value: String(orderCountRows[0]?.count || 0),
          change: '0%',
        },
        products: {
          title: 'Products',
          value: String(productCountRows[0]?.count || 0),
          change: '0%',
        },
        visitors: {
          title: 'Inventory Alerts',
          value: String(lowStockRows.length),
          change: '0%',
        },
      },
      salesChart: lastSevenDays,
      recentOrders: recentOrderRows.map((order) => ({
        id: String(order.id),
        date: new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        amount: `₹${toCurrency(order.total_amount).toLocaleString('en-IN')}`,
        status: order.status,
      })),
      inventoryAlerts: lowStockRows.map((product) => ({
        product: product.name,
        stock: Number(product.stock),
        status: Number(product.stock) === 0 ? 'Out of Stock' : 'Low Stock',
      })),
      topProducts: topProductRows.map((product) => ({
        name: product.name,
        price: `₹${toCurrency(product.price).toLocaleString('en-IN')}`,
        sold: `${Number(product.sales_count || 0)} sold`,
        image: parseImages(product.images)[0] || '📦',
      })),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch dashboard metrics' })
  }
}

module.exports = { getDashboardMetrics }
