
const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const { testConnection } = require('./config/database')
const app = require('./app')

const PORT = process.env.PORT || 5001

async function startServer() {
  try {
    await testConnection()

    return app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed:', error)
    process.exit(1)
  }
}

if (require.main === module) {
  startServer()
}

module.exports = { app, startServer }
