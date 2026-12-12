require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })

const bcrypt = require('bcrypt')
const { connection, connectDatabase } = require('./src/config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

const seedDatabase = () => {
  connectDatabase((connectionError) => {
    if (connectionError) {
      console.error('Seeding failed:', connectionError.message)
      process.exit(1)
      return
    }

    void insertSeedData()
  })
}

const insertSeedData = async () => {
  try {
    const sellerRows = await query('SELECT id FROM sellers WHERE email = ? LIMIT 1', ['seller@bazaard.local'])
    if (sellerRows.length === 0) {
      const passwordHash = await bcrypt.hash('password123', 10)
      const sellerResult = await query(
        `INSERT INTO sellers (name, email, password, phone, company_name, location, role)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ['Demo Seller', 'seller@bazaard.local', passwordHash, '9999999999', 'BAZAARD Demo Store', 'Bengaluru, India', 'seller']
      )

      const sellerId = sellerResult.insertId

      await query(
        `INSERT INTO products (seller_id, name, description, category, price, stock, images, sales_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sellerId, 'Wireless Earbuds', 'Premium wireless earbuds with deep bass.', 'Electronics', 3999, 8, JSON.stringify(['https://images.unsplash.com/photo-1546435770-a3e426bf472b']), 18,
          sellerId, 'Smart Watch', 'Smart watch with health tracking.', 'Electronics', 2499, 12, JSON.stringify(['https://images.unsplash.com/photo-1523275335684-37898b6baf30']), 11,
        ]
      )

      const productRows = await query('SELECT id, name, price FROM products WHERE seller_id = ? ORDER BY id ASC', [sellerId])
      const firstProduct = productRows[0]

      await query(
        `INSERT INTO orders (seller_id, customer_name, customer_email, customer_phone, total_amount, status, payment_status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sellerId, 'Demo Customer', 'demo@example.com', '9876543210', Number(firstProduct.price), 'Delivered', 'Paid']
      )

      const orderRows = await query('SELECT id FROM orders WHERE seller_id = ? ORDER BY id DESC LIMIT 1', [sellerId])
      const orderId = orderRows[0].id

      await query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, firstProduct.id, 1, Number(firstProduct.price), Number(firstProduct.price)]
      )
    }

    console.log('Development seed complete')
    process.exit(0)
  } catch (error) {
    console.error('Seeding failed:', error.message)
    process.exit(1)
  }
}

seedDatabase()
