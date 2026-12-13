function authenticate(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  req.seller = { ...req.user, sellerId: req.user.id }
  return next()
}

module.exports = { authenticate, protect: authenticate }