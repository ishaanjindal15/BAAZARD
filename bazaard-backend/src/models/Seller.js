const { connection } = require('../config/database')

const query = (sql, values = []) => new Promise((resolve, reject) => {
  connection.query(sql, values, (error, results) => {
    if (error) {
      return reject(error)
    }

    resolve(results)
  })
})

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

const getSellerByEmail = async (email) => {
  const rows = await query('SELECT * FROM sellers WHERE LOWER(email) = LOWER(?) LIMIT 1', [email])
  return rows[0] ? serializeSeller(rows[0]) : null
}

const getSellerById = async (id) => {
  const rows = await query('SELECT * FROM sellers WHERE id = ? LIMIT 1', [id])
  return rows[0] ? serializeSeller(rows[0]) : null
}

module.exports = { getSellerByEmail, getSellerById, serializeSeller }
