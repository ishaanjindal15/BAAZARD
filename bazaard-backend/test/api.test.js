const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const { after, before, test } = require('node:test')
const bcrypt = require('bcrypt')
const app = require('../src/app')
const { pool } = require('../src/config/database')
const { AUTH_COOKIE_NAME, createAuthToken } = require('../src/config/passport')
const cloudinaryService = require('../src/services/cloudinaryService')
const httpFetch = global.fetch

const seller = {
  seller_id: 7,
  store_name: 'Sample Store',
  owner_name: 'Sample Seller',
  email: 'seller@example.com',
  phone: null,
  status: 'active',
}
const token = createAuthToken(seller.seller_id)
const authCookie = `${AUTH_COOKIE_NAME}=${token}`
let server
let apiUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  apiUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    })
  }
})

function mockDatabase(t, execute) {
  const originalExecute = pool.execute
  pool.execute = execute
  t.after(() => {
    pool.execute = originalExecute
  })
}

function mockConnection(t, execute) {
  const statements = []
  const connection = {
    beginTransaction: async () => statements.push('BEGIN'),
    execute: async (query, parameters) => {
      statements.push(query)
      return execute(query, parameters)
    },
    commit: async () => statements.push('COMMIT'),
    rollback: async () => statements.push('ROLLBACK'),
    release: () => statements.push('RELEASE'),
  }
  const originalGetConnection = pool.getConnection
  pool.getConnection = async () => connection
  t.after(() => {
    pool.getConnection = originalGetConnection
  })
  return statements
}

async function apiRequest(path, { method = 'GET', body, cookie } = {}) {
  const headers = {}
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'
  if (cookie) headers.Cookie = cookie

  const response = await httpFetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })
  const text = await response.text()
  let data = text
  try {
    data = JSON.parse(text)
  } catch {
    // Keep plain-text responses available to health-check tests.
  }
  return { response, data }
}

function sellerLookup(query, parameters) {
  if (query.includes('FROM sellers WHERE seller_id = ?')) {
    assert.deepEqual(parameters, [seller.seller_id])
    return [[seller]]
  }
  return null
}

test('health endpoint responds without querying the database', async () => {
  const { response, data } = await apiRequest('/')
  assert.equal(response.status, 200)
  assert.equal(data, 'BAZAARD backend is alive')
})

test('registration stores a bcrypt hash and returns the existing seller response shape', async (t) => {
  const calls = []
  mockDatabase(t, async (query, parameters) => {
    calls.push({ query, parameters })
    if (query.startsWith('SELECT seller_id FROM sellers')) return [[]]
    if (query.startsWith('INSERT INTO sellers')) return [{ insertId: seller.seller_id }]
    throw new Error(`Unexpected SQL in registration test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: {
      storeName: seller.store_name,
      ownerName: seller.owner_name,
      email: ' SELLER@example.com ',
      password: 'secure-password',
    },
  })

  assert.equal(response.status, 201)
  assert.equal(data.seller.id, seller.seller_id)
  assert.equal(data.seller.email, seller.email)
  assert.match(response.headers.get('set-cookie'), new RegExp(`^${AUTH_COOKIE_NAME}=`))
  assert.match(response.headers.get('set-cookie'), /HttpOnly/i)
  assert.equal(calls[1].parameters[2], seller.email)
  assert.equal(await bcrypt.compare('secure-password', calls[1].parameters[3]), true)
})

test('login accepts the stored password and issues an auth cookie', async (t) => {
  const passwordHash = await bcrypt.hash('secure-password', 4)
  mockDatabase(t, async (query, parameters) => {
    assert.match(query, /FROM sellers WHERE LOWER\(email\) = LOWER\(\?\)/)
    assert.deepEqual(parameters, [seller.email])
    return [[{ ...seller, password_hash: passwordHash }]]
  })

  const { response, data } = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email: seller.email, password: 'secure-password' },
  })
  assert.equal(response.status, 200)
  assert.equal(data.seller.id, seller.seller_id)
  assert.match(response.headers.get('set-cookie'), new RegExp(`^${AUTH_COOKIE_NAME}=`))
  assert.match(response.headers.get('set-cookie'), /HttpOnly/i)
})

test('login rejects an incorrect password without issuing an auth cookie', async (t) => {
  const passwordHash = await bcrypt.hash('correct-password', 4)
  mockDatabase(t, async () => [[{
    ...seller,
    password_hash: passwordHash,
  }]])

  const { response, data } = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email: seller.email, password: 'wrong-password' },
  })

  assert.equal(response.status, 401)
  assert.equal(data.message, 'Invalid email or password')
  assert.equal(response.headers.get('set-cookie'), null)
})

test('seller profile returns the authenticated seller identity', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in seller profile test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/auth/me', { cookie: authCookie })
  assert.equal(response.status, 200)
  assert.equal(data.seller.sellerId, seller.seller_id)
  assert.equal(data.seller.email, seller.email)
})

test('logout clears the auth cookie', async () => {
  const { response, data } = await apiRequest('/api/auth/logout', { method: 'POST' })
  assert.equal(response.status, 200)
  assert.equal(data.message, 'Logged out successfully')
  assert.match(response.headers.get('set-cookie'), new RegExp(`^${AUTH_COOKIE_NAME}=`))
  assert.match(response.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/i)
})

test('protected product route rejects a request without a token', async () => {
  const { response, data } = await apiRequest('/api/products')
  assert.equal(response.status, 401)
  assert.equal(data.message, 'Authentication required.')
})

test('product listing returns only the authenticated seller products', async (t) => {
  const products = [{ product_id: 3, seller_id: seller.seller_id, name: 'Earbuds' }]
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query === 'SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC') {
      assert.deepEqual(parameters, [seller.seller_id])
      return [products]
    }
    throw new Error(`Unexpected SQL in product listing test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/products', { cookie: authCookie })
  assert.equal(response.status, 200)
  assert.deepEqual(data.products, products)
})

test('product creation rejects a missing image before database writes', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in product validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/products', {
    method: 'POST',
    body: { name: 'Earbuds' },
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Product image is required.')
})

test('product creation stores the listing and returns the saved product', async (t) => {
  const product = {
    product_id: 21,
    seller_id: seller.seller_id,
    category: 'electronics',
    name: 'Earbuds',
    description: 'Wireless earbuds',
    price: 1499,
    quantity: 5,
    image: 'https://images.example/earbuds.png',
    attributes: { color: 'Black' },
  }
  t.mock.method(cloudinaryService, 'uploadImage', async () => product.image)
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query.startsWith('INSERT INTO products')) {
      assert.equal(parameters[0], seller.seller_id)
      assert.equal(parameters[2], product.name)
      return [{ insertId: product.product_id }]
    }
    if (query === 'SELECT * FROM products WHERE product_id = ?') return [[product]]
    throw new Error(`Unexpected SQL in product creation test: ${query}`)
  })

  const body = new FormData()
  body.append('photo', new Blob(['image bytes'], { type: 'image/png' }), 'earbuds.png')
  body.append('category', product.category)
  body.append('name', product.name)
  body.append('description', product.description)
  body.append('price', String(product.price))
  body.append('quantity', String(product.quantity))
  body.append('attributes', JSON.stringify(product.attributes))

  const { response, data } = await apiRequest('/api/products', {
    method: 'POST',
    body,
    cookie: authCookie,
  })
  assert.equal(response.status, 201)
  assert.equal(data.product.product_id, product.product_id)
  assert.equal(data.product.image, product.image)
})

test('product update changes only the authenticated seller product', async (t) => {
  const product = {
    product_id: 21,
    seller_id: seller.seller_id,
    name: 'Earbuds',
    price: 1499,
    quantity: 5,
    attributes: {},
  }
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query === 'SELECT * FROM products WHERE product_id = ?') return [[product]]
    if (query === 'UPDATE products SET name = ? WHERE product_id = ?') {
      assert.deepEqual(parameters, ['New Earbuds', product.product_id])
      product.name = parameters[0]
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in product update test: ${query}`)
  })

  const { response, data } = await apiRequest(`/api/products/${product.product_id}`, {
    method: 'PUT',
    body: { name: 'New Earbuds' },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.product.name, 'New Earbuds')
})

test('product deletion succeeds for an owned product', async (t) => {
  const product = { product_id: 21, seller_id: seller.seller_id }
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query === 'SELECT * FROM products WHERE product_id = ?') return [[product]]
    if (query === 'DELETE FROM products WHERE product_id = ?') {
      assert.deepEqual(parameters, [product.product_id])
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in product deletion test: ${query}`)
  })

  const { response, data } = await apiRequest(`/api/products/${product.product_id}`, {
    method: 'DELETE',
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.message, 'Product deleted successfully.')
})

test('inventory reports stock levels for the authenticated seller', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query.includes('FROM products WHERE seller_id = ? ORDER BY name')) {
      return [[
        { product_id: 1, name: 'In stock', quantity: 12 },
        { product_id: 2, name: 'Low stock', quantity: 4 },
        { product_id: 3, name: 'Empty', quantity: 0 },
      ]]
    }
    throw new Error(`Unexpected SQL in inventory test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/inventory', { cookie: authCookie })
  assert.equal(response.status, 200)
  assert.deepEqual(data.products.map((product) => product.status), ['In Stock', 'Low Stock', 'Out of Stock'])
})

test('inventory rejects negative stock before updating the database', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in stock validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/inventory/4/stock', {
    method: 'PUT',
    body: { quantity: -1 },
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Quantity must be zero or a positive whole number.')
})

test('inventory updates stock and returns the new quantity', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query.startsWith('UPDATE products SET quantity = ?')) {
      assert.deepEqual(parameters, [0, 3, seller.seller_id])
      return [{ affectedRows: 1 }]
    }
    if (query === 'SELECT product_id, quantity FROM products WHERE product_id = ?') {
      return [[{ product_id: 3, quantity: 0 }]]
    }
    throw new Error(`Unexpected SQL in stock update test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/inventory/3/stock', {
    method: 'PUT',
    body: { quantity: 0 },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.product.quantity, 0)
})

test('order listing returns an empty result and zeroed statistics', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    if (query.includes('FROM orders o JOIN customers')) return [[]]
    throw new Error(`Unexpected SQL in empty orders test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/orders', { cookie: authCookie })
  assert.equal(response.status, 200)
  assert.deepEqual(data.orders, [])
  assert.deepEqual(data.stats, {
    total: 0,
    pending: 0,
    processing: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0,
  })
})

test('order status rejects values outside the supported statuses', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in order validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/orders/15/status', {
    method: 'PUT',
    body: { status: 'Unknown' },
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Invalid order status.')
})

test('order status updates a seller-owned order in a transaction', async (t) => {
  const statements = mockConnection(t, async (query, parameters) => {
    if (query.startsWith('SELECT 1 FROM order_items')) {
      assert.deepEqual(parameters, [15, seller.seller_id])
      return [[{ 1: 1 }]]
    }
    return [{ affectedRows: 1 }]
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in order status test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/orders/15/status', {
    method: 'PUT',
    body: { status: 'Shipped' },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.message, 'Order status updated successfully.')
  assert.ok(statements.includes('COMMIT'))
  assert.ok(statements.includes('RELEASE'))
  assert.ok(!statements.includes('ROLLBACK'))
})

test('payment creation rejects a non-positive amount without calling the gateway', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in payment validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/payments/create-order', {
    method: 'POST',
    body: { amount: 0 },
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Enter a valid amount.')
})

test('payment creation records a gateway order and commits the transaction', async (t) => {
  const originalKeyId = process.env.RAZORPAY_KEY_ID
  const originalSecret = process.env.RAZORPAY_KEY_SECRET
  const originalFetch = global.fetch
  process.env.RAZORPAY_KEY_ID = 'test-key'
  process.env.RAZORPAY_KEY_SECRET = 'test-secret'
  let gatewayRequest
  global.fetch = async (url, options) => {
    gatewayRequest = { url, options }
    return { ok: true, json: async () => ({ id: 'order_gateway_1' }) }
  }
  const statements = mockConnection(t, async (query, parameters) => {
    if (query.startsWith('SELECT customer_id FROM customers')) return [[]]
    if (query.startsWith('INSERT INTO customers')) {
      assert.deepEqual(parameters, ['Customer Name', 'customer@example.com', null])
      return [{ insertId: 41 }]
    }
    if (query.startsWith('INSERT INTO orders')) {
      assert.equal(parameters[1], 41)
      assert.equal(parameters[2], 25)
      assert.equal(parameters[3], 25)
      return [{ insertId: 17 }]
    }
    if (query.startsWith('INSERT INTO payments')) {
      assert.deepEqual(parameters, [17, 25])
      return [{ affectedRows: 1 }]
    }
    if (query.startsWith('UPDATE payments SET transaction_id')) {
      assert.equal(parameters[0], 'order_gateway_1')
      assert.equal(parameters[2], 17)
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in payment creation test: ${query}`)
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in payment creation auth: ${query}`)
  })
  t.after(() => {
    if (originalKeyId === undefined) delete process.env.RAZORPAY_KEY_ID
    else process.env.RAZORPAY_KEY_ID = originalKeyId
    if (originalSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET
    else process.env.RAZORPAY_KEY_SECRET = originalSecret
    global.fetch = originalFetch
  })

  const { response, data } = await apiRequest('/api/payments/create-order', {
    method: 'POST',
    body: { amount: 25, customerName: 'Customer Name', customerEmail: 'customer@example.com' },
    cookie: authCookie,
  })
  assert.equal(response.status, 201)
  assert.equal(data.order.id, 'order_gateway_1')
  assert.equal(data.keyId, 'test-key')
  assert.equal(gatewayRequest.url, 'https://api.razorpay.com/v1/orders')
  const gatewayOrderPayload = JSON.parse(gatewayRequest.options.body)
  assert.equal(gatewayOrderPayload.amount, 2500)
  assert.equal(gatewayOrderPayload.currency, 'INR')
  assert.match(gatewayOrderPayload.receipt, /^ORD-\d+$/)
  assert.ok(statements.includes('COMMIT'))
  assert.ok(statements.includes('RELEASE'))
  assert.ok(!statements.includes('ROLLBACK'))
})

test('payment verification rejects missing gateway fields', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in payment validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/payments/verify', {
    method: 'POST',
    body: {},
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Incomplete Razorpay verification data.')
})

test('payment verification records a valid signature transactionally', async (t) => {
  const originalSecret = process.env.RAZORPAY_KEY_SECRET
  process.env.RAZORPAY_KEY_SECRET = 'test-secret'
  const orderId = 'order_gateway_1'
  const paymentId = 'pay_gateway_1'
  const signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
  const statements = mockConnection(t, async (query, parameters) => {
    if (query.includes('FROM payments p') && query.includes('WHERE p.transaction_id = ?')) {
      assert.deepEqual(parameters, [orderId])
      return [[{ payment_id: 8, order_id: 17 }]]
    }
    if (query.startsWith('UPDATE payments SET transaction_id')) {
      assert.deepEqual(parameters, [paymentId, orderId, paymentId, 8])
      return [{ affectedRows: 1 }]
    }
    if (query.startsWith("UPDATE orders SET payment_status = 'Paid'")) {
      assert.deepEqual(parameters, [17])
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in payment verification test: ${query}`)
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in payment verification auth: ${query}`)
  })
  t.after(() => {
    if (originalSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET
    else process.env.RAZORPAY_KEY_SECRET = originalSecret
  })

  const { response, data } = await apiRequest('/api/payments/verify', {
    method: 'POST',
    body: {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.success, true)
  assert.ok(statements.includes('COMMIT'))
  assert.ok(statements.includes('RELEASE'))
  assert.ok(!statements.includes('ROLLBACK'))
})

test('return status rejects values outside the supported statuses', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in return validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/returns/9/status', {
    method: 'PUT',
    body: { status: 'Unknown' },
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Invalid return status.')
})

test('return approval commits the seller-authorized status update', async (t) => {
  const statements = mockConnection(t, async (query, parameters) => {
    if (query.includes('FROM returns r JOIN order_items')) {
      assert.deepEqual(parameters, [9, seller.seller_id])
      return [[{ return_id: 9, order_id: 17, status: 'Requested' }]]
    }
    if (query.startsWith('UPDATE returns SET status')) {
      assert.deepEqual(parameters, ['Approved', 9])
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in return approval test: ${query}`)
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in return approval auth: ${query}`)
  })

  const { response, data } = await apiRequest('/api/returns/9/status', {
    method: 'PUT',
    body: { status: 'Approved' },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.message, 'Return status updated successfully.')
  assert.ok(statements.includes('COMMIT'))
  assert.ok(!statements.includes('ROLLBACK'))
})

test('refund completion requires pickup and records the confirmed gateway refund', async (t) => {
  const originalKeyId = process.env.RAZORPAY_KEY_ID
  const originalSecret = process.env.RAZORPAY_KEY_SECRET
  const originalFetch = global.fetch
  process.env.RAZORPAY_KEY_ID = 'test-key'
  process.env.RAZORPAY_KEY_SECRET = 'test-secret'
  let gatewayRequest
  global.fetch = async (url, options) => {
    gatewayRequest = { url, options }
    return { ok: true, json: async () => ({ id: 'rfnd_gateway_1' }) }
  }
  const statements = mockConnection(t, async (query, parameters) => {
    if (query.includes('FROM returns r JOIN order_items')) {
      assert.deepEqual(parameters, [9, seller.seller_id])
      return [[{
        return_id: 9,
        order_id: 17,
        status: 'Picked Up',
        refund_amount: 12.5,
      }]]
    }
    if (query.includes('FROM payments') && query.includes("status = 'Paid'")) {
      assert.deepEqual(parameters, [17])
      return [[{ transaction_id: 'pay_gateway_1', status: 'Paid' }]]
    }
    if (query.startsWith('UPDATE payments SET status')) {
      assert.deepEqual(parameters.slice(0, 1), ['Refunded'])
      assert.equal(parameters[2], 17)
      assert.equal(parameters[3], 'pay_gateway_1')
      return [{ affectedRows: 1 }]
    }
    if (query.startsWith('UPDATE orders SET payment_status')) {
      assert.deepEqual(parameters, ['Refunded', 17])
      return [{ affectedRows: 1 }]
    }
    if (query.startsWith('UPDATE returns SET status')) {
      assert.deepEqual(parameters, ['Refunded', 9])
      return [{ affectedRows: 1 }]
    }
    throw new Error(`Unexpected SQL in refund test: ${query}`)
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in refund auth: ${query}`)
  })
  t.after(() => {
    if (originalKeyId === undefined) delete process.env.RAZORPAY_KEY_ID
    else process.env.RAZORPAY_KEY_ID = originalKeyId
    if (originalSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET
    else process.env.RAZORPAY_KEY_SECRET = originalSecret
    global.fetch = originalFetch
  })

  const { response, data } = await apiRequest('/api/returns/9/status', {
    method: 'PUT',
    body: { status: 'Refunded' },
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.equal(data.message, 'Return status updated successfully.')
  assert.equal(gatewayRequest.url, 'https://api.razorpay.com/v1/payments/pay_gateway_1/refund')
  assert.deepEqual(JSON.parse(gatewayRequest.options.body), { amount: 1250 })
  assert.ok(statements.includes('COMMIT'))
  assert.ok(!statements.includes('ROLLBACK'))
})

test('dashboard returns seller statistics and chart data', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    assert.deepEqual(parameters, [seller.seller_id])
    if (query.includes('AS totalProducts')) return [[{ totalProducts: 4, lowStock: 2 }]]
    if (query.includes('AS totalOrders')) {
      return [[{ totalOrders: 3, pendingOrders: 1, deliveredOrders: 1, totalRevenue: 120 }]]
    }
    if (query.includes('LIMIT 5')) {
      if (query.includes('GROUP BY oi.product_id')) return [[]]
      return [[{ order_id: 1, order_number: 'ORD-1', status: 'Pending' }]]
    }
    if (query.includes('AS revenue')) return [[{ date: '2025-01-01', revenue: 120, orders: 1 }]]
    if (query.includes('quantity <= 10')) return [[{ product_id: 4, name: 'Low stock', quantity: 2 }]]
    throw new Error(`Unexpected SQL in dashboard test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/dashboard', { cookie: authCookie })
  assert.equal(response.status, 200)
  assert.deepEqual(data.productStats, { totalProducts: 4, lowStock: 2 })
  assert.equal(data.orderStats.totalRevenue, 120)
  assert.equal(data.recentOrders.length, 1)
  assert.deepEqual(data.salesTrend, [{ date: '2025-01-01', revenue: 120, orders: 1 }])
  assert.equal(data.inventoryAlerts[0].quantity, 2)
})

test('AI listing endpoint rejects a missing photo without calling the AI service', async (t) => {
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in AI validation test: ${query}`)
  })

  const { response, data } = await apiRequest('/api/products/generate-listing', {
    method: 'POST',
    body: {},
    cookie: authCookie,
  })
  assert.equal(response.status, 400)
  assert.equal(data.message, 'Please upload a product photo.')
})

test('marketing search returns SerpApi listings with the existing response shape', async (t) => {
  const originalApiKey = process.env.SERPAPI_API_KEY
  const originalFetch = global.fetch
  process.env.SERPAPI_API_KEY = 'test-key'
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      shopping_results: [{
        title: 'Earbuds',
        source: 'Amazon.in',
        extracted_price: 1499,
        link: 'https://amazon.in/example',
      }],
    }),
  })
  mockDatabase(t, async (query, parameters) => {
    const user = sellerLookup(query, parameters)
    if (user) return user
    throw new Error(`Unexpected SQL in marketing search test: ${query}`)
  })
  t.after(() => {
    if (originalApiKey === undefined) delete process.env.SERPAPI_API_KEY
    else process.env.SERPAPI_API_KEY = originalApiKey
    global.fetch = originalFetch
  })

  const { response, data } = await apiRequest('/api/marketing/compare?query=earbuds', {
    cookie: authCookie,
  })
  assert.equal(response.status, 200)
  assert.deepEqual(data.competitors.map((item) => item.website), ['Amazon.in'])
  assert.equal(data.summary.lowest, 1499)
  assert.equal(data.summary.count, 1)
})
