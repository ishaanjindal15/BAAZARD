require('dotenv').config()

const express = require('express')
const cors = require('cors')
const multer = require('multer')
const productRoutes = require('../src/routes/productRoutes')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/products', productRoutes)

app.get('/', (req, res) => {
  res.send('BAZAARD backend is alive')
})

const PORT = process.env.PORT || 5001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})