const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { jwtSecret, jwtExpiresIn } = require('../config/env')
const { ApiError, asyncHandler } = require('../middleware/errors')
const { loginLimiter } = require('../middleware/rateLimit')

const router = express.Router()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const signToken = (user) => jwt.sign({ email: user.email }, jwtSecret, { algorithm: 'HS256', subject: user.id, expiresIn: jwtExpiresIn })

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {}
  const problems = []
  if (typeof name !== 'string' || !name.trim()) problems.push('name is required')
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) problems.push('a valid email is required')
  if (typeof password !== 'string' || password.length < 8) problems.push('password is required (at least 8 characters)')
  if (problems.length) throw new ApiError(400, 'Invalid registration data', problems)

  const normalized = email.trim().toLowerCase()
  if (await User.exists({ email: normalized })) throw new ApiError(409, 'An account with this email already exists')

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name: name.trim(), email: normalized, passwordHash })
  res.status(201).json({ user })
}))

// POST /api/auth/login  (stricter rate limit)
router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new ApiError(400, 'email and password are required')
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
  const ok = user && (await bcrypt.compare(password, user.passwordHash))
  if (!ok) throw new ApiError(401, 'Invalid email or password') // same message for both cases on purpose

  res.status(200).json({ token: signToken(user), tokenType: 'Bearer', expiresIn: jwtExpiresIn, user })
}))

module.exports = router
