const express = require('express')
const { protect } = require('../middleware/authMiddleware')
const { comparePrices } = require('../controllers/marketingController')

const router = express.Router()

router.get('/compare', protect, comparePrices)

module.exports = router
