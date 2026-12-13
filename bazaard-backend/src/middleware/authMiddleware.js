const { passport } = require('../config/passport')

function authenticate(req, res, next) {
  return passport.authenticate('jwt', { session: false }, (error, seller, info) => {
    if (error && ['JsonWebTokenError', 'NotBeforeError', 'TokenExpiredError'].includes(error.name)) {
      return res.status(401).json({ message: 'Invalid or expired token.' })
    }
    if (error) return next(error)
    if (!seller) {
      return res.status(401).json({
        message: info && info.message !== 'No auth token'
          ? 'Invalid or expired token.'
          : 'Authentication required.',
      })
    }

    req.user = seller
    req.seller = { ...seller, sellerId: seller.id }
    return next()
  })(req, res, next)
}

module.exports = { authenticate, protect: authenticate }