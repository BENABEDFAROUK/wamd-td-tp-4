require('dotenv').config()

const required = ['MONGODB_URI', 'JWT_SECRET']
const missing = required.filter((k) => !process.env[k])
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill it in.`)
  process.exit(1)
}
if (process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is too short. Use at least 16 random characters.')
  process.exit(1)
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  oauth: {
    issuer: process.env.OAUTH_ISSUER || '',
    audience: process.env.OAUTH_AUDIENCE || '',
    jwksUri: process.env.OAUTH_JWKS_URI || '',
    userinfoUrl: process.env.OAUTH_USERINFO_URL || '',
  },
}
