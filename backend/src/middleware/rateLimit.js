const rateLimit = require('express-rate-limit')

const WINDOW_MS = 15 * 60 * 1000

const handler = (message) => (_req, res) =>
  res.status(429).json({ error: { status: 429, message } })

// General limit: 100 requests / 15 minutes per IP on every /api route.
const apiLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many requests. Please try again in 15 minutes.'),
})

// Stricter limit on login (brute-force protection): 5 requests / 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: handler('Too many login attempts. Please try again in 15 minutes.'),
})

module.exports = { apiLimiter, loginLimiter }
