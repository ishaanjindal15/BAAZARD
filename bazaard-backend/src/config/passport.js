const bcrypt = require('bcrypt')
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const LocalStrategy = require('passport-local').Strategy
const JwtStrategy = require('passport-jwt').Strategy
const { ExtractJwt } = require('passport-jwt')
const { pool } = require('./database')
const passport = require('passport')
const AUTH_COOKIE_NAME = 'bazaard.auth'
const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000
const isProduction = process.env.NODE_ENV === 'production'
const authSecret = process.env.JWT_SECRET
  || process.env.SESSION_SECRET
  || (isProduction ? '' : crypto.randomBytes(32).toString('hex'))

if (!authSecret) {
  throw new Error('JWT_SECRET must be configured in production.')
}

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: AUTH_COOKIE_MAX_AGE,
  }
}

function clearAuthCookieOptions() {
  const { maxAge, ...options } = authCookieOptions()
  return options
}

function cookieTokenExtractor(req) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`))
  return cookie ? cookie.slice(AUTH_COOKIE_NAME.length + 1) : null
}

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

passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromExtractors([
    cookieTokenExtractor,
    ExtractJwt.fromAuthHeaderAsBearerToken(),
  ]),
  secretOrKey: authSecret,
}, async (payload, done) => {
  try {
    if (!payload.sellerId) return done(null, false)

    const [rows] = await pool.execute(
      `SELECT seller_id, store_name, owner_name, email, phone, status, created_at, updated_at
       FROM sellers WHERE seller_id = ? LIMIT 1`,
      [payload.sellerId]
    )
    if (!rows[0] || rows[0].status !== 'active') return done(null, false)
    return done(null, toPublicSeller(rows[0]))
  } catch (error) {
    return done(error)
  }
}))

function createAuthToken(sellerId) {
  return jwt.sign({ sellerId }, authSecret, { expiresIn: '7d' })
}

module.exports = {
  passport,
  toPublicSeller,
  AUTH_COOKIE_NAME,
  authCookieOptions,
  clearAuthCookieOptions,
  createAuthToken,
}
