const protect = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  return next()
}

const requireSellerRole = (req, res, next) => {
  if (!req.isAuthenticated() || (req.user.role !== 'seller' && req.user.role !== 'admin')) {
    return res.status(403).json({ message: 'Seller access required' })
  }

  return next()
}

module.exports = { protect, requireSellerRole }
