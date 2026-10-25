const express = require('express')
const { protect } = require('../middleware/authMiddleware')
const { getDashboardMetrics } = require('../controllers/sellerController')

const router = express.Router()

router.get('/dashboard', protect, getDashboardMetrics)

module.exports = router
