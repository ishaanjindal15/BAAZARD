const bcrypt = require('bcrypt')
const LocalStrategy = require('passport-local').Strategy
const { pool } = require('./database')
const passport = require('passport')

function toPublicSeller(seller) {
  const storeName = seller.store_name || ''
  return {
    id: seller.seller_id,
    sellerId: seller.seller_id,
    name: seller.owner_name || storeName,
    email: seller.email,
    role: 'seller',
    storeName,
    ownerName: seller.owner_name || '',
    profile: {
      phone: seller.phone || '',
      companyName: storeName,
    },
    createdAt: seller.created_at,
    updatedAt: seller.updated_at,
  }
}

passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      const [rows] = await pool.execute(
        `SELECT seller_id, store_name, owner_name, email, password_hash, phone, status, created_at, updated_at
         FROM sellers WHERE LOWER(email) = LOWER(?) LIMIT 1`,
        [email.trim()]
      )
      const seller = rows[0]
      if (!seller || seller.status !== 'active' || !seller.password_hash
        || !await bcrypt.compare(password, seller.password_hash)) {
        return done(null, false, { message: 'Invalid email or password' })
      }

      return done(null, toPublicSeller(seller))
    } catch (error) {
      return done(error)
    }
  }
))

passport.serializeUser((seller, done) => done(null, seller.id))

passport.deserializeUser(async (id, done) => {
  try {
    const [rows] = await pool.execute(
      `SELECT seller_id, store_name, owner_name, email, phone, status, created_at, updated_at
       FROM sellers WHERE seller_id = ? LIMIT 1`,
      [id]
    )
    if (!rows[0] || rows[0].status !== 'active') return done(null, false)
    return done(null, toPublicSeller(rows[0]))
  } catch (error) {
    return done(error)
  }
})

module.exports = { passport, toPublicSeller }
