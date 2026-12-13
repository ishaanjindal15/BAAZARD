
const path = require('path')
const crypto = require('crypto')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const express = require('express')
const cors = require('cors')
const session = require('express-session')
const MySQLStore = require('express-mysql-session')(session)
const { pool, testConnection } = require('./config/database')
const { passport } = require('./config/passport')
const productRoutes = require('./routes/productRoutes')
const authRoutes = require('./routes/authRoutes')
const inventoryRoutes = require('./routes/inventoryRoutes')
const orderRoutes = require('./routes/orderRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const returnRoutes = require('./routes/returnRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')
const marketingRoutes = require('./routes/marketingRoutes')

const app = express()
const isProduction = process.env.NODE_ENV === 'production'
const sessionSecret = process.env.SESSION_SECRET || (isProduction ? '' : crypto.randomBytes(32).toString('hex'))

if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be configured in production.')
}

if (isProduction) app.set('trust proxy', 1)

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
const sessionStore = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 24 * 60 * 60 * 1000,
  createDatabaseTable: false,
}, pool)
app.use(session({
  name: 'bazaard.sid',
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  },
}))
app.use(passport.initialize())
app.use(passport.session())

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/returns', returnRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/marketing', marketingRoutes)

app.get('/', (req, res) => {
  res.send('BAZAARD backend is alive')
})

const PORT = process.env.PORT || 5001

async function startServer() {
  try {
    await testConnection()
    await sessionStore.onReady()
    await pool.execute('SELECT session_id FROM sessions LIMIT 0')
    console.log('MySQL session store connected successfully!')

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database or session store connection failed:', error)
    process.exit(1)
  }
}

startServer()
