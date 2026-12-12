const express = require('express')
const { authenticate } = require('../middleware/authMiddleware')
const { comparePrices } = require('../controllers/marketingController')

const router = express.Router()

router.get('/compare', authenticate, comparePrices)

module.exports = router
