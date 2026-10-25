const bcrypt = require('bcrypt')
const LocalStrategy = require('passport-local').Strategy
const { connection } = require('./database')

const serializeSeller = (seller) => ({
  id: seller.id,
  name: seller.name,
  email: seller.email,
  role: seller.role,
  profile: {
    phone: seller.phone || '',
    companyName: seller.company_name || '',
    location: seller.location || '',
    bio: seller.bio || '',
    avatar: seller.avatar || '',
  },
  createdAt: seller.created_at,
  updatedAt: seller.updated_at,
})

const passport = require('passport')

passport.use(new LocalStrategy(
  { usernameField: 'email' },
  (email, password, done) => {
    connection.query(
      `SELECT id, name, email, password, role, phone, company_name, location, bio, avatar, created_at, updated_at
       FROM sellers WHERE LOWER(email) = LOWER(?) LIMIT 1`,
      [email.trim()],
      (error, rows) => {
        if (error) return done(error)
        if (!rows[0]) return done(null, false, { message: 'Invalid email or password' })

        const seller = rows[0]
        bcrypt.compare(password, seller.password, (compareError, matches) => {
          if (compareError) return done(compareError)
          if (!matches) return done(null, false, { message: 'Invalid email or password' })

          delete seller.password
          done(null, serializeSeller(seller))
        })
      }
    )
  }
))

passport.serializeUser((seller, done) => done(null, seller.id))

passport.deserializeUser((id, done) => {
  connection.query(
    `SELECT id, name, email, role, phone, company_name, location, bio, avatar, created_at, updated_at
     FROM sellers WHERE id = ? LIMIT 1`,
    [id],
    (error, rows) => {
      if (error) return done(error)
      if (!rows[0]) return done(null, false)
      done(null, serializeSeller(rows[0]))
    }
  )
})

module.exports = passport
