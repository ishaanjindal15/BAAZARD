
const { pool } = require('../config/database')

const Product = {
  // Create a new product
  async create({
    seller_id,
    category,
    name,
    description,
    price,
    quantity,
    image,
    attributes,
  }) {
    const [result] = await pool.execute(
      `INSERT INTO products
       (seller_id, category, name, description, price, quantity, image, attributes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        seller_id,
        category,
        name,
        description || null,
        price,
        quantity,
        image,
        JSON.stringify(attributes || {}),
      ]
    )

    return this.findById(result.insertId)
  },

  // Fetch all products, optionally filtered by seller
  async findAll(sellerId = null) {
    let query = 'SELECT * FROM products'
    let params = []

    if (sellerId !== null) {
      query += ' WHERE seller_id = ?'
      params.push(sellerId)
    }

    query += ' ORDER BY created_at DESC'

    const [rows] = await pool.execute(query, params)
    return rows
  },

  // Fetch one product by ID
  async findById(productId) {
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE product_id = ?',
      [productId]
    )

    return rows[0] || null
  },

  // Update product details
  async update(productId, updates) {
    const allowedFields = {
      category: 'category',
      name: 'name',
      description: 'description',
      price: 'price',
      quantity: 'quantity',
      image: 'image',
      attributes: 'attributes',
    }

    const fields = []
    const values = []

    for (const [key, value] of Object.entries(updates)) {
      const column = allowedFields[key]

      if (!column || value === undefined) continue

      fields.push(`${column} = ?`)
      values.push(
        key === 'attributes' ? JSON.stringify(value) : value
      )
    }

    if (fields.length === 0) {
      return this.findById(productId)
    }

    values.push(productId)

    await pool.execute(
      `UPDATE products SET ${fields.join(', ')} WHERE product_id = ?`,
      values
    )

    return this.findById(productId)
  },

  // Delete a product
  async delete(productId) {
    const [result] = await pool.execute(
      'DELETE FROM products WHERE product_id = ?',
      [productId]
    )

    return result.affectedRows > 0
  },
}

module.exports = Product
