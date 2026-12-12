const { connection } = require('../config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

const normalizeOrder = (order, items = []) => ({
  id: order.id,
  customerName: order.customer_name,
  customerEmail: order.customer_email,
  customerPhone: order.customer_phone || '',
  items: items.map((item) => ({
    product: String(item.product_id || item.product || ''),
    name: item.product_name || item.name || 'Product',
    quantity: Number(item.quantity || 0),
    price: Number(item.unit_price ?? item.price ?? 0),
    subtotal: Number(item.subtotal || 0),
  })),
  totalAmount: Number(order.total_amount || 0),
  status: order.status,
  paymentStatus: order.payment_status,
  createdAt: order.created_at,
  updatedAt: order.updated_at,
})

const getOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12))
    const status = String(req.query.status || '').trim()
    const search = String(req.query.search || '').trim()
    const offset = (page - 1) * limit

    const whereClauses = ['seller_id = ?']
    const values = [req.user.id]

    if (status) {
      whereClauses.push('status = ?')
      values.push(status)
    }

    if (search) {
      const term = `%${search.toLowerCase()}%`
      whereClauses.push('(LOWER(customer_name) LIKE ? OR LOWER(customer_email) LIKE ?)')
      values.push(term, term)
    }

    const whereClause = `WHERE ${whereClauses.join(' AND ')}`
    const rows = await query(
      `SELECT * FROM orders ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    )
    const countRows = await query(`SELECT COUNT(*) AS count FROM orders ${whereClause}`, values)

    const orderIds = rows.map((row) => row.id)
    const itemsByOrder = {}

    if (orderIds.length > 0) {
      const placeholders = orderIds.map(() => '?').join(', ')
      const itemRows = await query(
        `SELECT oi.*, p.name AS product_name
         FROM order_items oi
         LEFT JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id IN (${placeholders})`,
        orderIds
      )

      itemRows.forEach((item) => {
        if (!itemsByOrder[item.order_id]) {
          itemsByOrder[item.order_id] = []
        }
        itemsByOrder[item.order_id].push(item)
      })
    }

    return res.json({
      orders: rows.map((order) => normalizeOrder(order, itemsByOrder[order.id] || [])),
      total: Number(countRows[0]?.count || 0),
      page,
      pages: Math.ceil(Number(countRows[0]?.count || 0) / limit),
      limit,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch orders' })
  }
}

const getOrderById = async (req, res) => {
  try {
    const orderRows = await query('SELECT * FROM orders WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
    if (orderRows.length === 0) {
      return res.status(404).json({ message: 'Order not found' })
    }

    const itemRows = await query(
      `SELECT oi.*, p.name AS product_name
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    )

    return res.json({ order: normalizeOrder(orderRows[0], itemRows) })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid order ID' })
  }
}

const createOrder = async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, items, paymentStatus, status } = req.body
    const sellerId = req.user.id

    await new Promise((resolve, reject) => {
      connection.beginTransaction((error) => {
        if (error) {
          return reject(error)
        }

        resolve()
      })
    })

    try {
      const normalizedItems = []
      let totalAmount = 0

      for (const item of items) {
        const productRows = await query(
          'SELECT id, name, price, stock FROM products WHERE id = ? AND seller_id = ? FOR UPDATE',
          [item.product, sellerId]
        )
        const product = productRows[0]
        const quantity = Number(item.quantity)
        const unitPrice = Number(product.price)
        const subtotal = unitPrice * quantity

        totalAmount += subtotal
        normalizedItems.push({ productId: product.id, quantity, unitPrice, subtotal })
      }

      const result = await query(
        `INSERT INTO orders (seller_id, customer_name, customer_email, customer_phone, total_amount, status, payment_status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sellerId, String(customerName).trim(), String(customerEmail).trim().toLowerCase(), String(customerPhone || '').trim(), Number(totalAmount.toFixed(2)), status || 'Pending', paymentStatus || 'Pending']
      )

      for (const item of normalizedItems) {
        await query(
          'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
          [result.insertId, item.productId, item.quantity, item.unitPrice, item.subtotal]
        )
        await query(
          'UPDATE products SET stock = stock - ?, sales_count = sales_count + ? WHERE id = ? AND seller_id = ?',
          [item.quantity, item.quantity, item.productId, sellerId]
        )
      }

      const createdOrderRows = await query('SELECT * FROM orders WHERE id = ? LIMIT 1', [result.insertId])
      const itemRows = await query(
        'SELECT oi.*, p.name AS product_name FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?',
        [result.insertId]
      )

      await new Promise((resolve, reject) => {
        connection.commit((error) => {
          if (error) {
            return reject(error)
          }
          resolve()
        })
      })

      return res.status(201).json({ order: normalizeOrder(createdOrderRows[0], itemRows) })
    } catch (error) {
      await new Promise((resolve) => {
        connection.rollback(() => resolve())
      })
      throw error
    }
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to create order' })
  }
}

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    const result = await query('UPDATE orders SET status = ? WHERE id = ? AND seller_id = ?', [status, req.params.id, req.user.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' })
    }

    const orderRows = await query('SELECT * FROM orders WHERE id = ? AND seller_id = ? LIMIT 1', [req.params.id, req.user.id])
    const itemRows = await query(
      'SELECT oi.*, p.name AS product_name FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?',
      [req.params.id]
    )

    return res.json({ order: normalizeOrder(orderRows[0], itemRows) })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid order update request' })
  }
}

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
}
