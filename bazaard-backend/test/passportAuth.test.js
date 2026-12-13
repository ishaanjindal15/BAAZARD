const assert = require('node:assert/strict')
const { test } = require('node:test')
const bcrypt = require('bcrypt')
const { pool } = require('../src/config/database')
const { passport, AUTH_COOKIE_NAME, createAuthToken } = require('../src/config/passport')
const { registerSeller } = require('../src/controllers/authController')
const { authenticate } = require('../src/middleware/authMiddleware')

test('registration stores a hashed password and sets an HTTP-only auth token cookie', async () => {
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
  }
  const response = {
    statusCode: null,
    payload: null,
    cookieName: null,
    cookieValue: null,
    cookieOptions: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.payload = payload
      return this
    },
    cookie(name, value, options) {
      this.cookieName = name
      this.cookieValue = value
      this.cookieOptions = options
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
    assert.equal(response.cookieName, AUTH_COOKIE_NAME)
    assert.equal(response.cookieOptions.httpOnly, true)
    assert.ok(response.cookieValue)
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

test('JWT authentication verifies tokens and rejects requests without one', async () => {
  const originalExecute = pool.execute
  pool.execute = async (_query, parameters) => {
    assert.deepEqual(parameters, [12])
    return [[{
      seller_id: 12,
      store_name: 'Sample Store',
      owner_name: 'Sample Seller',
      email: 'seller@example.com',
      status: 'active',
    }]]
  }

  const response = {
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

  try {
    const request = {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${createAuthToken(12)}` },
    }
    await new Promise((resolve, reject) => {
      authenticate(request, {}, (error) => {
        if (error) return reject(error)
        return resolve()
      })
    })
    assert.equal(request.seller.sellerId, 12)

    const anonymousResponse = { ...response }
    authenticate({ headers: {} }, anonymousResponse, () => {
      assert.fail('Request without a token should not continue')
    })
    assert.equal(anonymousResponse.statusCode, 401)
    assert.equal(anonymousResponse.body.message, 'Authentication required.')

    const invalidTokenResponse = { ...response, statusCode: null, body: null }
    authenticate({ headers: { cookie: `${AUTH_COOKIE_NAME}=invalid` } }, invalidTokenResponse, () => {
      assert.fail('Invalid token should not continue')
    })
    assert.equal(invalidTokenResponse.statusCode, 401)
    assert.equal(invalidTokenResponse.body.message, 'Invalid or expired token.')
  } finally {
    pool.execute = originalExecute
  }
})
