const express = require('express')
const { protect } = require('../middleware/authMiddleware')
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} = require('../controllers/orderController')

const router = express.Router()

router.get('/', protect, getOrders)
router.get('/:id', protect, getOrderById)
router.post('/', protect, createOrder)
router.patch('/:id/status', protect, updateOrderStatus)

module.exports = router
