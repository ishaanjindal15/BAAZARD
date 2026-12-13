const assert = require('node:assert/strict')
const { test } = require('node:test')
const bcrypt = require('bcrypt')
const { pool } = require('../src/config/database')
const { passport } = require('../src/config/passport')
const { registerSeller } = require('../src/controllers/authController')
const { authenticate } = require('../src/middleware/authMiddleware')

test('registration stores a hashed password and creates a Passport session', async () => {
  const originalExecute = pool.execute
  const calls = []
  pool.execute = async (query, parameters) => {
    calls.push({ query, parameters })
    if (query.startsWith('SELECT seller_id')) return [[]]
    return [{ insertId: 23 }]
  }

  const request = {
    body: {
      storeName: 'Sample Store',
      ownerName: 'Sample Seller',
      email: ' SELLER@example.com ',
      password: 'correct-password',
    },
    logIn(seller, callback) {
      this.user = seller
      callback(null)
    },
  }
  const response = {
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.payload = payload
      return this
    },
  }

  try {
    await registerSeller(request, response, (error) => {
      assert.ifError(error)
    })

    assert.equal(response.statusCode, 201)
    assert.equal(response.payload.seller.id, 23)
    assert.equal(response.payload.seller.name, 'Sample Seller')
    assert.equal(request.user.id, 23)
    assert.equal(calls[1].query.includes('password_hash'), true)
    assert.equal(calls[1].parameters[0], 'Sample Store')
    assert.equal(calls[1].parameters[2], 'seller@example.com')
    assert.equal(await bcrypt.compare('correct-password', calls[1].parameters[3]), true)
  } finally {
    pool.execute = originalExecute
  }
})

test('Passport Local checks the stored password hash and returns the seller identity', async () => {
  const originalExecute = pool.execute
  const passwordHash = await bcrypt.hash('correct-password', 4)
  pool.execute = async (_query, parameters) => {
    assert.deepEqual(parameters, ['seller@example.com'])
    return [[{
      seller_id: 12,
      store_name: 'Sample Store',
      owner_name: 'Sample Seller',
      email: 'seller@example.com',
      password_hash: passwordHash,
      status: 'active',
    }]]
  }

  try {
    const strategy = passport._strategy('local')
    const verify = (password) => new Promise((resolve, reject) => {
      strategy._verify('seller@example.com', password, (error, seller, info) => {
        if (error) return reject(error)
        return resolve({ seller, info })
      })
    })

    const valid = await verify('correct-password')
    assert.equal(valid.seller.id, 12)
    assert.equal(valid.seller.sellerId, 12)
    assert.equal(valid.seller.name, 'Sample Seller')
    assert.equal('password' in valid.seller, false)

    const invalid = await verify('incorrect-password')
    assert.equal(invalid.seller, false)
    assert.equal(invalid.info.message, 'Invalid email or password')
  } finally {
    pool.execute = originalExecute
  }
})

test('session middleware rejects anonymous requests and maps authenticated sellers', () => {
  const anonymousResponse = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
  authenticate({ isAuthenticated: () => false }, anonymousResponse, () => {
    assert.fail('Anonymous request should not continue')
  })
  assert.equal(anonymousResponse.statusCode, 401)

  const request = {
    user: { id: 12, email: 'seller@example.com' },
    isAuthenticated: () => true,
  }
  let continued = false
  authenticate(request, {}, () => {
    continued = true
  })
  assert.equal(continued, true)
  assert.equal(request.seller.sellerId, 12)
})
