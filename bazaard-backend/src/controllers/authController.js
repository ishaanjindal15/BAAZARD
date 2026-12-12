const bcrypt = require('bcrypt')
const { connection } = require('../config/database')

const serializeSeller = (seller) => ({
  id: seller.id,
  name: seller.name,
  email: seller.email,
  role: seller.role,
  profile: seller.profile || {
    phone: seller.phone || '',
    companyName: seller.company_name || '',
    location: seller.location || '',
    bio: seller.bio || '',
    avatar: seller.avatar || '',
  },
  createdAt: seller.createdAt || seller.created_at,
  updatedAt: seller.updatedAt || seller.updated_at,
})

const registerSeller = (req, res, next) => {
  const { name, email, password } = req.body
  const profile = req.body.profile || {}
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' })
  }

  bcrypt.hash(password, 10, (hashError, hashedPassword) => {
    if (hashError) return next(hashError)

    connection.query(
      `INSERT INTO sellers (name, email, password, role, phone, company_name, location, bio, avatar)
       VALUES (?, ?, ?, 'seller', ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        hashedPassword,
        profile.phone || null,
        profile.companyName || null,
        profile.location || null,
        profile.bio || null,
        profile.avatar || null,
      ],
      (insertError, result) => {
        if (insertError) return next(insertError)

        connection.query(
          `SELECT id, name, email, role, phone, company_name, location, bio, avatar, created_at, updated_at
           FROM sellers WHERE id = ?`,
          [result.insertId],
          (selectError, rows) => {
            if (selectError) return next(selectError)

            req.logIn(serializeSeller(rows[0]), (loginError) => {
              if (loginError) return next(loginError)
              return res.status(201).json({ seller: serializeSeller(rows[0]) })
            })
          }
        )
      }
    )
  })
}

const loginSeller = (req, res) => res.json({ seller: serializeSeller(req.user) })

const logoutSeller = (req, res, next) => {
  req.logout((logoutError) => {
    if (logoutError) return next(logoutError)

    req.session.destroy((destroyError) => {
      if (destroyError) return next(destroyError)
      res.clearCookie('bazaard.sid', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      })
      return res.json({ message: 'Logged out successfully' })
    })
  })
}

const getProfile = (req, res) => res.json({ seller: serializeSeller(req.user) })

module.exports = { registerSeller, loginSeller, logoutSeller, getProfile }
