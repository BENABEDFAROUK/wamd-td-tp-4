// Every error leaves the API in this one shape: { error: { status, message, details? } }
class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = err.status || 500
  let message = err.message
  let details = err.details

  if (err.name === 'ValidationError') {
    status = 400
    message = 'Validation failed'
    details = Object.values(err.errors).map((e) => e.message)
  } else if (err.name === 'CastError') {
    status = 400
    message = `Invalid value for ${err.path}`
  } else if (err.code === 11000) {
    status = 409
    message = 'A record with this value already exists'
  } else if (err.type === 'entity.parse.failed') {
    status = 400
    message = 'Request body is not valid JSON'
  } else if (status === 500) {
    console.error(err)
    message = 'Internal server error'
    details = undefined
  }

  res.status(status).json({ error: { status, message, ...(details ? { details } : {}) } })
}

module.exports = { ApiError, asyncHandler, notFound, errorHandler }
