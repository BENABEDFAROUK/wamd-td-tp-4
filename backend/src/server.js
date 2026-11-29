const { port } = require('./config/env')
const connectDB = require('./config/db')
const app = require('./app')

connectDB()
  .then(() => app.listen(port, () => console.log(`PHONE X API running on http://localhost:${port}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message)
    process.exit(1)
  })
