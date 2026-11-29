// Fills the products collection with the PHONE X sample catalogue.  Run: npm run seed
const mongoose = require('mongoose')
const { mongoUri } = require('../src/config/env')
const Product = require('../src/models/Product')
const sample = require('../data/sample-products.json')

async function main() {
  await mongoose.connect(mongoUri)
  await Product.deleteMany({})
  const created = await Product.insertMany(sample)
  console.log(`Seeded ${created.length} products`)
  await mongoose.disconnect()
}

main().catch((err) => { console.error(err); process.exit(1) })
