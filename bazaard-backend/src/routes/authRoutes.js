const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { pool } = require('../config/database')
const { authenticate } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { storeName, ownerName, email, password, phone } = req.body
    if (!storeName || !email || !password) {
      return res.status(400).json({ message: 'Store name, email and password are required.' })
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' })
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'JWT_SECRET is not configured.' })
    }

    const [existing] = await pool.execute('SELECT seller_id FROM sellers WHERE email = ?', [String(email).trim().toLowerCase()])
    if (existing.length) {
      return res.status(409).json({ message: 'A seller with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(String(password), 10)
    const [result] = await pool.execute(
      'INSERT INTO sellers (store_name, owner_name, email, password_hash, phone, status) VALUES (?, ?, ?, ?, ?, ?)',
      [storeName.trim(), ownerName?.trim() || null, String(email).trim().toLowerCase(), passwordHash, phone?.trim() || null, 'active']
    )

    const seller = { sellerId: result.insertId, storeName: storeName.trim(), ownerName: ownerName?.trim() || null, email: String(email).trim().toLowerCase() }
    const token = jwt.sign(seller, process.env.JWT_SECRET, { expiresIn: '7d' })
    return res.status(201).json({ message: 'Registration successful.', token, seller })
  } catch (error) {
    console.error('Seller registration error:', error)
    return res.status(500).json({ message: 'Failed to register seller.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'JWT_SECRET is not configured.' })
    }

    const [rows] = await pool.execute(
      'SELECT seller_id, store_name, owner_name, email, password_hash, status FROM sellers WHERE email = ?',
      [String(email).trim().toLowerCase()]
    )
    const sellerRow = rows[0]
    if (!sellerRow || sellerRow.status !== 'active' || !sellerRow.password_hash) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const validPassword = await bcrypt.compare(String(password), sellerRow.password_hash)
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const seller = { sellerId: sellerRow.seller_id, storeName: sellerRow.store_name, ownerName: sellerRow.owner_name, email: sellerRow.email }
    const token = jwt.sign(seller, process.env.JWT_SECRET, { expiresIn: '7d' })
    return res.status(200).json({ message: 'Login successful.', token, seller })
  } catch (error) {
    console.error('Seller login error:', error)
    return res.status(500).json({ message: 'Failed to login.' })
  }
})

router.get('/me', authenticate, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT seller_id, store_name, owner_name, email, phone, status FROM sellers WHERE seller_id = ?',
    [req.seller.sellerId]
  )
  if (!rows[0]) return res.status(404).json({ message: 'Seller not found.' })
  return res.json({ seller: rows[0] })
})

module.exports = router