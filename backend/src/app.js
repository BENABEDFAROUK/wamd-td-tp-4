const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const { clientOrigin } = require('./config/env')
const { apiLimiter } = require('./middleware/rateLimit')
const { notFound, errorHandler } = require('./middleware/errors')

const app = express()

app.use(helmet())
app.use(cors({ origin: clientOrigin.split(',').map((s) => s.trim()), methods: ['GET', 'POST', 'PUT', 'DELETE'], allowedHeaders: ['Content-Type', 'Authorization'] }))
app.use(express.json({ limit: '100kb' }))

app.get('/', (_req, res) => res.json({ name: 'PHONE X API', status: 'ok' }))

app.use('/api', apiLimiter)
app.use('/api/auth', require('./routes/auth'))
app.use('/api/products', require('./routes/products'))

app.use(notFound)
app.use(errorHandler)

module.exports = app
