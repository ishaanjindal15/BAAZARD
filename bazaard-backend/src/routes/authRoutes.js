const express = require('express')
const { authenticate } = require('../middleware/authMiddleware')
const { registerSeller, loginSeller, logoutSeller, getProfile } = require('../controllers/authController')

const router = express.Router()

router.post('/register', registerSeller)
router.post('/login', loginSeller)
router.post('/logout', authenticate, logoutSeller)
router.get('/me', authenticate, getProfile)

module.exports = router