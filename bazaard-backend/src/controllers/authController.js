const bcrypt = require('bcrypt')
const { pool } = require('../config/database')
const { passport, toPublicSeller } = require('../config/passport')

async function registerSeller(req, res, next) {
  const body = req.body || {}
  const { storeName, ownerName, email, password } = body
  const profile = body.profile && typeof body.profile === 'object' ? body.profile : {}
  const normalizedStoreName = String(storeName || profile.companyName || body.name || '').trim()
  const normalizedOwnerName = String(ownerName || body.name || '').trim()
  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (!normalizedStoreName || !normalizedEmail || !password) {
    return res.status(400).json({ message: 'Store name, email, and password are required.' })
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' })
  }

  try {
    const [existing] = await pool.execute('SELECT seller_id FROM sellers WHERE email = ? LIMIT 1', [normalizedEmail])
    if (existing.length) return res.status(409).json({ message: 'A seller with this email already exists.' })

    const hashedPassword = await bcrypt.hash(String(password), 10)
    const [result] = await pool.execute(
      `INSERT INTO sellers (store_name, owner_name, email, password_hash, phone, status)
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [
        normalizedStoreName,
        normalizedOwnerName || null,
        normalizedEmail,
        hashedPassword,
        profile.phone || null,
      ]
    )
    const seller = toPublicSeller({
      seller_id: result.insertId,
      store_name: normalizedStoreName,
      owner_name: normalizedOwnerName,
      email: normalizedEmail,
      phone: profile.phone,
    })

    req.logIn(seller, (loginError) => {
      if (loginError) return next(loginError)
      return res.status(201).json({ seller })
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A seller with this email already exists.' })
    }
    return next(error)
  }
}

function loginSeller(req, res, next) {
  passport.authenticate('local', (error, seller, info) => {
    if (error) return next(error)
    if (!seller) return res.status(401).json({ message: info?.message || 'Invalid email or password.' })

    req.logIn(seller, (loginError) => {
      if (loginError) return next(loginError)
      return res.json({ seller })
    })
  })(req, res, next)
}

function logoutSeller(req, res, next) {
  req.logout((logoutError) => {
    if (logoutError) return next(logoutError)

    req.session.destroy((destroyError) => {
      if (destroyError) return next(destroyError)
      res.clearCookie('bazaard.sid', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
      })
      return res.json({ message: 'Logged out successfully' })
    })
  })
}

const getProfile = (req, res) => res.json({ seller: req.user })

module.exports = { registerSeller, loginSeller, logoutSeller, getProfile }
