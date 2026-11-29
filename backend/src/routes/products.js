const express = require('express')
const mongoose = require('mongoose')
const Product = require('../models/Product')
const { requireAuth } = require('../middleware/auth')
const { ApiError, asyncHandler } = require('../middleware/errors')

const router = express.Router()

// Only these fields can be written by a client (blocks mass assignment of _id, timestamps...)
const WRITABLE = ['name', 'description', 'price', 'category', 'imageUrl', 'stock', 'brand', 'oldPrice', 'rating', 'reviews', 'images']
const pick = (body) => Object.fromEntries(WRITABLE.filter((k) => body && body[k] !== undefined).map((k) => [k, body[k]]))

function checkId(req, _res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return next(new ApiError(400, 'Invalid product id'))
  next()
}

// GET /api/products  (public). Optional: ?category=Phones&search=iphone&minPrice=&maxPrice=&sort=price-asc
router.get('/', asyncHandler(async (req, res) => {
  const { category, search, minPrice, maxPrice, sort } = req.query
  const filter = {}
  if (typeof category === 'string' && category) filter.category = category
  if (typeof search === 'string' && search.trim()) {
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = [{ name: new RegExp(safe, 'i') }, { brand: new RegExp(safe, 'i') }]
  }
  const price = {}
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) price.$gte = Number(minPrice)
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) price.$lte = Number(maxPrice)
  if (Object.keys(price).length) filter.price = price

  const sorts = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } }
  const products = await Product.find(filter).sort(sorts[sort] || { createdAt: 1, _id: 1 })
  res.status(200).json({ count: products.length, products })
}))

// GET /api/products/:id  (public)
router.get('/:id', checkId, asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) throw new ApiError(404, 'Product not found')
  res.status(200).json({ product })
}))

// POST /api/products  (JWT / OAuth2 token required)
router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const product = await Product.create(pick(req.body))
  res.status(201).json({ product })
}))

// PUT /api/products/:id  (JWT / OAuth2 token required)
router.put('/:id', requireAuth, checkId, asyncHandler(async (req, res) => {
  const data = pick(req.body)
  if (!Object.keys(data).length) throw new ApiError(400, 'No valid product fields in the request body')
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
  if (!product) throw new ApiError(404, 'Product not found')
  res.status(200).json({ product })
}))

// DELETE /api/products/:id  (JWT / OAuth2 token required)
router.delete('/:id', requireAuth, checkId, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) throw new ApiError(404, 'Product not found')
  res.status(200).json({ message: 'Product deleted', id: req.params.id })
}))

module.exports = router
