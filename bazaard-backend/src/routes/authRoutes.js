const express = require('express')
const passport = require('../config/passport')
const {
  registerSeller,
  loginSeller,
  logoutSeller,
  getProfile,
} = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/register', registerSeller)

router.post('/login', (req, res, next) => {
  passport.authenticate('local', (error, seller, info) => {
    if (error) return next(error)
    if (!seller) return res.status(401).json({ message: info.message })

    req.logIn(seller, (loginError) => {
      if (loginError) return next(loginError)
      return loginSeller(req, res)
    })
  })(req, res, next)
})

router.post('/logout', protect, logoutSeller)
router.get('/me', protect, getProfile)

module.exports = router