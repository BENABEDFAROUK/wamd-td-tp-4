const mongoose = require('mongoose')

// Core fields required by the lab: name, description, price, category, imageUrl, stock.
// Extra optional fields (brand, oldPrice, rating, reviews, images) keep the data compatible
// with the React store from TD-TP 2.
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'name is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'description is required'], trim: true, maxlength: 2000 },
    price: { type: Number, required: [true, 'price is required'], min: [0, 'price must be 0 or more'] },
    category: { type: String, required: [true, 'category is required'], trim: true, enum: { values: ['Phones', 'Laptops', 'Tablets'], message: 'category must be Phones, Laptops or Tablets' } },
    imageUrl: { type: String, required: [true, 'imageUrl is required'], trim: true },
    stock: { type: Number, required: [true, 'stock is required'], min: [0, 'stock must be 0 or more'], validate: { validator: Number.isInteger, message: 'stock must be a whole number' } },
    brand: { type: String, trim: true, default: '' },
    oldPrice: { type: Number, min: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviews: { type: Number, min: 0, default: 0 },
    images: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => { ret.id = ret._id.toString(); delete ret._id },
    },
  }
)

productSchema.index({ name: 'text', brand: 'text', description: 'text' })

module.exports = mongoose.model('Product', productSchema)
