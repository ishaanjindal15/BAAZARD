require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') })

const crypto = require('crypto')
const express = require('express')
const cors = require('cors')
const session = require('express-session')
const MySQLStore = require('express-mysql-session')(session)
const { connection, connectDatabase, closeDatabase } = require('./config/database')
const passport = require('./config/passport')
const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const orderRoutes = require('./routes/orderRoutes')
const sellerRoutes = require('./routes/sellerRoutes')
const marketingRoutes = require('./routes/marketingRoutes')

if (!process.env.SESSION_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    console.error('SESSION_SECRET must be set before the server can start.')
    process.exit(1)
  }

  process.env.SESSION_SECRET = crypto.randomBytes(32).toString('hex')
  console.warn('SESSION_SECRET is not set; using a temporary development secret. Set SESSION_SECRET in .env to keep sessions across restarts.')
}

const app = express()
const PORT = Number(process.env.PORT) || 5001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}
const sessionStore = new MySQLStore(
  {
    clearExpired: true,
    expiration: COOKIE_OPTIONS.maxAge,
    createDatabaseTable: false,
    endConnectionOnClose: false,
  },
  connection
)

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
)
app.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('origin') && req.get('origin') !== FRONTEND_URL) {
    return res.status(403).json({ message: 'Origin not allowed' })
  }
  return next()
})
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(session({
  name: 'bazaard.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: COOKIE_OPTIONS,
}))
app.use(passport.initialize())
app.use(passport.session())

app.get('/', (req, res) => {
  res.json({ message: 'BAZAARD backend is alive' })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/seller', sellerRoutes)
app.use('/api/marketing', marketingRoutes)

app.use((error, req, res, next) => {
  console.error('Unhandled API error:', error)
  res.status(500).json({ message: 'Internal server error' })
})

let server
let shuttingDown = false

const startServer = () => {
  connectDatabase((connectionError) => {
    if (connectionError) {
      console.error('Server failed to start because the MySQL connection did not succeed.')
      process.exit(1)
      return
    }

    sessionStore.onReady().then(() => {
      connection.query('SELECT session_id FROM sessions LIMIT 1', (schemaError) => {
        if (schemaError) {
          console.error('MySQL sessions table is unavailable. Execute schema.sql before starting the server.')
          return sessionStore.close()
            .then(() => closeDatabase(() => process.exit(1)))
            .catch(() => closeDatabase(() => process.exit(1)))
        }

        server = app.listen(PORT, () => {
          console.log(`BAZAARD backend listening on http://localhost:${PORT}`)
        })
      })
    }).catch((error) => {
      console.error('MySQL session store failed to initialize:', error.message)
      closeDatabase(() => process.exit(1))
    })
  })
}

const shutdown = () => {
  if (shuttingDown) return
  shuttingDown = true

  const closeStoreAndDatabase = () => {
    sessionStore.close()
      .then(() => closeDatabase((error) => process.exit(error ? 1 : 0)))
      .catch((error) => {
        console.error('Unable to close MySQL session store:', error.message)
        closeDatabase(() => process.exit(1))
      })
  }

  if (server) {
    server.close(closeStoreAndDatabase)
  } else {
    closeStoreAndDatabase()
  }
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

startServer()
