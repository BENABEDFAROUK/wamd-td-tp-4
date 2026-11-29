// Runs the test list from the lab (section 10 and 9) against a running server.
// Usage: start the API (npm start), then in another terminal: npm run smoke
// Optional: BASE_URL=http://localhost:3000 npm run smoke
// Note: it ends by exhausting the rate limits, so wait 15 minutes (or restart the server) before running it again.
const BASE = process.env.BASE_URL || 'http://localhost:3000'
const stamp = Date.now()
const user = { name: 'Test User', email: `test${stamp}@example.com`, password: 'Passw0rd!123' }
let passed = 0
let failed = 0

async function call(method, path, { body, token, raw } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(BASE + path, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) })
  let json = null
  try { json = await res.json() } catch { /* empty body */ }
  return { status: res.status, json }
}

function check(name, cond, extra = '') {
  if (cond) { passed++; console.log(`  PASS  ${name}`) } else { failed++; console.log(`  FAIL  ${name} ${extra}`) }
}

const goodProduct = { name: 'Test Phone', description: 'A phone created by the smoke test.', price: 49900, category: 'Phones', imageUrl: 'https://example.com/phone.webp', stock: 5 }

async function main() {
  console.log(`Testing ${BASE}\n\nAuthentication`)
  let r = await call('POST', '/api/auth/register', { body: user })
  check('Register a new user -> 201', r.status === 201 && r.json?.user?.email === user.email, JSON.stringify(r))
  check('Response never contains the password or hash', !JSON.stringify(r.json).toLowerCase().includes('passwordhash') && !JSON.stringify(r.json).includes(user.password))
  r = await call('POST', '/api/auth/register', { body: user })
  check('Register with an existing email -> 409', r.status === 409, JSON.stringify(r))
  r = await call('POST', '/api/auth/register', { body: { name: '', email: 'bad', password: '123' } })
  check('Register with invalid data -> 400', r.status === 400 && Array.isArray(r.json?.error?.details), JSON.stringify(r))
  r = await call('POST', '/api/auth/login', { body: { email: user.email, password: user.password } })
  const token = r.json?.token
  check('Login with valid credentials -> 200 + JWT', r.status === 200 && typeof token === 'string' && token.split('.').length === 3, JSON.stringify(r))
  r = await call('POST', '/api/auth/login', { body: { email: user.email, password: 'wrong-password' } })
  check('Login with invalid credentials -> 401', r.status === 401, JSON.stringify(r))

  console.log('\nProduct management')
  r = await call('GET', '/api/products')
  const list = r.json?.products || []
  check('Retrieve the product list -> 200', r.status === 200 && list.length > 0 && list[0].id, JSON.stringify(r).slice(0, 200))
  const firstId = list[0]?.id
  r = await call('GET', `/api/products/${firstId}`)
  check('Retrieve a single product -> 200', r.status === 200 && r.json?.product?.id === firstId, JSON.stringify(r).slice(0, 200))
  r = await call('GET', '/api/products?category=Laptops')
  check('Filter by category works', r.status === 200 && r.json.products.every((p) => p.category === 'Laptops'))
  r = await call('POST', '/api/products', { body: goodProduct, token })
  const newId = r.json?.product?.id
  check('Create a product with a valid token -> 201', r.status === 201 && newId, JSON.stringify(r))
  r = await call('PUT', `/api/products/${newId}`, { body: { price: 45900, stock: 3 }, token })
  check('Update a product with a valid token -> 200', r.status === 200 && r.json?.product?.price === 45900 && r.json.product.stock === 3, JSON.stringify(r))
  r = await call('DELETE', `/api/products/${newId}`, { token })
  check('Delete a product with a valid token -> 200', r.status === 200, JSON.stringify(r))
  r = await call('GET', `/api/products/${newId}`)
  check('Deleted product is gone -> 404', r.status === 404, JSON.stringify(r))

  console.log('\nSecurity and error handling')
  r = await call('POST', '/api/products', { body: goodProduct })
  check('Protected request without a token -> 401', r.status === 401, JSON.stringify(r))
  r = await call('POST', '/api/products', { body: goodProduct, token: 'not.a.token' })
  check('Protected request with an invalid token -> 401', r.status === 401, JSON.stringify(r))
  r = await call('DELETE', `/api/products/${firstId}`)
  check('Delete without a token -> 401', r.status === 401, JSON.stringify(r))
  r = await call('GET', '/api/products/123')
  check('Invalid product id -> 400', r.status === 400, JSON.stringify(r))
  r = await call('GET', '/api/products/64b7f0f0f0f0f0f0f0f0f0f0')
  check('Unknown product id -> 404', r.status === 404, JSON.stringify(r))
  r = await call('POST', '/api/products', { body: { name: 'Only a name' }, token })
  check('Missing product information -> 400', r.status === 400 && Array.isArray(r.json?.error?.details), JSON.stringify(r))
  r = await call('POST', '/api/products', { body: { ...goodProduct, price: -5, category: 'Shoes' }, token })
  check('Invalid product information -> 400', r.status === 400, JSON.stringify(r))
  r = await call('POST', '/api/products', { raw: '{bad json', token })
  check('Malformed JSON -> 400', r.status === 400, JSON.stringify(r))
  r = await call('GET', '/api/nothing-here')
  check('Unknown route -> 404 in the standard error format', r.status === 404 && r.json?.error?.status === 404, JSON.stringify(r))

  console.log('\nRate limiting (runs last)')
  let loginStatus = 0
  let loginCalls = 0
  for (let i = 0; i < 10 && loginStatus !== 429; i++) { r = await call('POST', '/api/auth/login', { body: { email: user.email, password: 'wrong' } }); loginStatus = r.status; loginCalls++ }
  check(`Login is limited to 5 per 15 min -> 429 (got it on login request #${loginCalls + 2} of the run)`, loginStatus === 429 && r.json?.error?.status === 429)
  let apiStatus = 0
  let n = 0
  for (; n < 120 && apiStatus !== 429; n++) { r = await call('GET', '/api/products'); apiStatus = r.status }
  check(`General API limit of 100 per 15 min -> 429 (reached after ${n} extra requests)`, apiStatus === 429)

  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}

main().catch((e) => { console.error('Could not reach the API. Is it running?', e.message); process.exit(1) })
