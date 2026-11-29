const jwt = require('jsonwebtoken')
const { createRemoteJWKSet, jwtVerify } = require('jose')
const { jwtSecret, oauth } = require('../config/env')
const { ApiError } = require('./errors')

const jwks = oauth.jwksUri ? createRemoteJWKSet(new URL(oauth.jwksUri)) : null

function getBearerToken(req) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')
  return scheme === 'Bearer' && token ? token : null
}

// 1) Token issued by this API at login (HS256, signed with JWT_SECRET)
function verifyLocalToken(token) {
  try {
    const p = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] })
    return { type: 'local', id: p.sub, email: p.email }
  } catch {
    return null
  }
}

// 2) OAuth 2.0 / OpenID Connect token that is a signed JWT (checked against the provider's public keys)
async function verifyOAuthJwt(token) {
  if (!jwks) return null
  try {
    const opts = {}
    if (oauth.issuer) opts.issuer = oauth.issuer
    if (oauth.audience) opts.audience = oauth.audience
    const { payload } = await jwtVerify(token, jwks, opts)
    return { type: 'oauth', id: payload.sub, email: payload.email }
  } catch {
    return null
  }
}

// 3) OAuth 2.0 opaque access token: ask the provider's userinfo endpoint who it belongs to
async function verifyOAuthOpaque(token) {
  if (!oauth.userinfoUrl) return null
  try {
    const res = await fetch(oauth.userinfoUrl, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) return null
    const info = await res.json()
    return info.sub ? { type: 'oauth', id: info.sub, email: info.email } : null
  } catch {
    return null
  }
}

// Protects a route: continue when the token is valid, answer 401 otherwise.
async function requireAuth(req, _res, next) {
  try {
    const token = getBearerToken(req)
    if (!token) throw new ApiError(401, 'Authentication required. Send the header: Authorization: Bearer <token>')

    const user = verifyLocalToken(token) || (await verifyOAuthJwt(token)) || (await verifyOAuthOpaque(token))
    if (!user) throw new ApiError(401, 'Invalid or expired token')

    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

module.exports = { requireAuth }
