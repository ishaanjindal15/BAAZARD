
const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const express = require('express')
const cors = require('cors')
const { testConnection } = require('./config/database')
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

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use(passport.initialize())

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

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed:', error)
    process.exit(1)
  }
}

startServer()
