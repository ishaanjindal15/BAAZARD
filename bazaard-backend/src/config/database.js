require('dotenv').config({ path: require('path').resolve(__dirname, '..', '..', '.env') })

const mysql = require('mysql2')
//const missingSettings = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'].filter(
//  (setting) => process.env[setting] === undefined
//)

//if (missingSettings.length > 0) {
//  throw new Error(
//    `Missing MySQL configuration values: ${missingSettings.join(', ')}. ` +
//      'Create bazaard-backend/.env from .env.example and set your MySQL credentials.'
//  )
//}

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Raghav@123456',
  database: process.env.DB_NAME || 'backend',
  charset: 'utf8mb4',
  multipleStatements: false,
})

const connectDatabase = (callback) => {
  connection.connect((error) => {
    if (error) {
      console.error('Unable to connect to MySQL database:', error.message)
      return callback(error)
    }

    console.log('MySQL connection successful')
    callback()
  })
}

const closeDatabase = (callback) => {
  connection.end((error) => {
    if (error) {
      console.error('Unable to close MySQL connection:', error.message)
      return callback(error)
    }

    console.log('MySQL connection closed')
    callback()
  })
}

module.exports = { connection, connectDatabase, closeDatabase }
