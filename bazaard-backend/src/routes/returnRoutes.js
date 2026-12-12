const express = require('express')
const crypto = require('crypto')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.return_id, r.reason, r.description, r.quantity, r.refund_amount, r.status, r.requested_at,
              oi.order_item_id, oi.order_id, oi.product_name, o.order_number,
              c.customer_id, c.name AS customer_name, c.email AS customer_email
       FROM returns r
       JOIN order_items oi ON oi.order_item_id = r.order_item_id
       JOIN orders o ON o.order_id = oi.order_id
       JOIN customers c ON c.customer_id = o.customer_id
       WHERE oi.seller_id = ? ORDER BY r.requested_at DESC`,
      [req.seller.sellerId]
    )
    return res.json({ returns: rows })
  } catch (error) {
    console.error('Returns fetch error:', error)
    return res.status(500).json({ message: 'Failed to fetch returns.' })
  }
})

router.put('/:id/status', async (req, res) => {
  const allowed = ['Approved', 'Rejected', 'Picked Up', 'Refunded']
  const status = req.body.status
  const returnId = Number(req.params.id)
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid return status.' })

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute(
      `SELECT r.*, oi.order_id, oi.seller_id, o.payment_status
       FROM returns r JOIN order_items oi ON oi.order_item_id = r.order_item_id
       JOIN orders o ON o.order_id = oi.order_id
       WHERE r.return_id = ? AND oi.seller_id = ?`,
      [returnId, req.seller.sellerId]
    )
    if (!rows.length) {
      await connection.rollback()
      return res.status(404).json({ message: 'Return request not found.' })
    }
    const returnRow = rows[0]

    if (status === 'Refunded') {
      if (returnRow.status !== 'Picked Up') {
        await connection.rollback()
        return res.status(400).json({ message: 'The return must be marked Picked Up before refund.' })
      }
      if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        await connection.rollback()
        return res.status(503).json({ message: 'Razorpay credentials are missing. The refund was not processed.' })
      }
      const [payments] = await connection.execute(
        `SELECT transaction_id, status FROM payments
         WHERE order_id = ? AND status = 'Paid' ORDER BY payment_id DESC LIMIT 1`,
        [returnRow.order_id]
      )
      if (!payments.length || !payments[0].transaction_id) {
        await connection.rollback()
        return res.status(400).json({ message: 'No verified payment exists for this order.' })
      }
      const basicAuth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')
      const refundResponse = await fetch(`https://api.razorpay.com/v1/payments/${payments[0].transaction_id}/refund`, {
        method: 'POST',
        headers: { Authorization: `Basic ${basicAuth}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Math.round(Number(returnRow.refund_amount) * 100) }),
      })
      const refundData = await refundResponse.json().catch(() => ({}))
      if (!refundResponse.ok || !refundData.id) {
        await connection.rollback()
        return res.status(502).json({ message: 'The payment gateway did not confirm the refund.' })
      }

      await connection.execute(
        'UPDATE payments SET status = ?, gateway_response = ? WHERE order_id = ? AND transaction_id = ?',
        ['Refunded', JSON.stringify(refundData), returnRow.order_id, payments[0].transaction_id]
      )
      await connection.execute('UPDATE orders SET payment_status = ? WHERE order_id = ?', ['Refunded', returnRow.order_id])
    }

    await connection.execute('UPDATE returns SET status = ? WHERE return_id = ?', [status, returnId])
    await connection.commit()
    return res.json({ message: 'Return status updated successfully.' })
  } catch (error) {
    await connection.rollback()
    console.error('Return status update error:', error)
    return res.status(500).json({ message: 'Failed to update return status.' })
  } finally {
    connection.release()
  }
})

module.exports = router
