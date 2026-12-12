const express = require('express')
const crypto = require('crypto')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const [payments] = await pool.execute(
      `SELECT p.payment_id, p.order_id, p.transaction_id, p.payment_method,
              p.payment_provider, p.amount, p.status, p.paid_at, p.created_at,
              c.name AS customer_name, c.email AS customer_email
       FROM payments p
       JOIN orders o ON o.order_id = p.order_id
       JOIN customers c ON c.customer_id = o.customer_id
       JOIN order_items oi ON oi.order_id = o.order_id
       WHERE oi.seller_id = ?
       GROUP BY p.payment_id
       ORDER BY p.created_at DESC`,
      [req.seller.sellerId]
    )
    return res.json({ payments })
  } catch (error) {
    console.error('Payments fetch error:', error)
    return res.status(500).json({ message: 'Failed to fetch payments.' })
  }
})

router.post('/create-order', async (req, res) => {
  const amount = Number(req.body.amount)
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Enter a valid amount.' })
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ message: 'Razorpay credentials are missing.' })
  }

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const customerName = String(req.body.customerName || '').trim()
    const customerEmail = String(req.body.customerEmail || '').trim()
    if (!customerName || !customerEmail) {
      await connection.rollback()
      return res.status(400).json({ message: 'Customer name and email are required.' })
    }

    let [customers] = await connection.execute('SELECT customer_id FROM customers WHERE email = ?', [customerEmail])
    let customerId
    if (customers.length) {
      customerId = customers[0].customer_id
    } else {
      const [customerResult] = await connection.execute(
        'INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)',
        [customerName, customerEmail, String(req.body.customerPhone || '').trim() || null]
      )
      customerId = customerResult.insertId
    }

    const orderNumber = `ORD-${Date.now()}`
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (order_number, customer_id, status, payment_status, subtotal, shipping_fee, discount, total_amount)
       VALUES (?, ?, 'Pending', 'Pending', ?, 0, 0, ?)`,
      [orderNumber, customerId, amount, amount]
    )
    await connection.execute(
      `INSERT INTO payments (order_id, payment_method, payment_provider, amount, status)
       VALUES (?, 'Razorpay', 'Razorpay', ?, 'Pending')`,
      [orderResult.insertId, amount]
    )

    const basicAuth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')
    const gatewayResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: `Basic ${basicAuth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency: 'INR', receipt: orderNumber }),
    })
    const gatewayOrder = await gatewayResponse.json().catch(() => ({}))
    if (!gatewayResponse.ok || !gatewayOrder.id) {
      await connection.rollback()
      return res.status(502).json({ message: 'Razorpay could not create the payment order.' })
    }

    await connection.execute(
      'UPDATE payments SET transaction_id = ?, gateway_response = ? WHERE order_id = ?',
      [gatewayOrder.id, JSON.stringify(gatewayOrder), orderResult.insertId]
    )
    await connection.commit()
    return res.status(201).json({ success: true, keyId: process.env.RAZORPAY_KEY_ID, order: gatewayOrder })
  } catch (error) {
    await connection.rollback()
    console.error('Create Razorpay order error:', error)
    return res.status(500).json({ message: 'Failed to create payment order.' })
  } finally {
    connection.release()
  }
})

router.post('/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Incomplete Razorpay verification data.' })
  }
  if (!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ message: 'Razorpay secret is missing.' })

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex')
  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ success: false, message: 'Payment signature verification failed.' })
  }

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute(
      `SELECT p.payment_id, p.order_id FROM payments p
       JOIN orders o ON o.order_id = p.order_id
       WHERE p.transaction_id = ?`,
      [razorpay_order_id]
    )
    if (!rows.length) {
      await connection.rollback()
      return res.status(404).json({ success: false, message: 'Payment record not found.' })
    }
    await connection.execute(
      `UPDATE payments SET transaction_id = ?, status = 'Paid', paid_at = CURRENT_TIMESTAMP,
       gateway_response = JSON_OBJECT('razorpay_order_id', ?, 'razorpay_payment_id', ?, 'verified', true)
       WHERE payment_id = ?`,
      [razorpay_payment_id, razorpay_order_id, razorpay_payment_id, rows[0].payment_id]
    )
    await connection.execute("UPDATE orders SET payment_status = 'Paid' WHERE order_id = ?", [rows[0].order_id])
    await connection.commit()
    return res.json({ success: true, message: 'Payment verified and recorded.' })
  } catch (error) {
    await connection.rollback()
    console.error('Payment verify error:', error)
    return res.status(500).json({ success: false, message: 'Failed to verify payment.' })
  } finally {
    connection.release()
  }
})

module.exports = router
