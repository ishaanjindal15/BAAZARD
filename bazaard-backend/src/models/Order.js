const { connection } = require('../config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

const normalizeOrder = (order) => ({
  id: order.id,
  sellerId: order.seller_id,
  customerName: order.customer_name,
  customerEmail: order.customer_email,
  customerPhone: order.customer_phone || '',
  totalAmount: Number(order.total_amount || 0),
  status: order.status,
  paymentStatus: order.payment_status,
  createdAt: order.created_at,
  updatedAt: order.updated_at,
})

const getOrderById = async (id) => {
  const rows = await query('SELECT * FROM orders WHERE id = ? LIMIT 1', [id])
  return rows[0] ? normalizeOrder(rows[0]) : null
}

module.exports = { getOrderById, normalizeOrder }
