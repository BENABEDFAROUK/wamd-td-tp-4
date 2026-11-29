import { discountOf } from '../utils/format'

export const cartCount = (s) => s.cart.items.reduce((n, i) => n + i.qty, 0)
export const cartSubtotal = (s) => s.cart.items.reduce((n, i) => n + i.qty * i.price, 0)
// Usage: useSelector(findProduct(id)). Products now come from the store (loaded from the API).
export const findProduct = (id) => (s) => (id ? s.products.items.find((p) => p.id === id) || null : null)

// Pure helper, called inside useMemo so selectors never return fresh arrays.
export function filterProducts(products, { search, dept, priceMin, priceMax, sort }) {
  const q = search.trim().toLowerCase()
  const lo = Number(priceMin) || 0
  const hi = priceMax === '' ? Infinity : Number(priceMax)
  const list = products.filter(
    (p) =>
      (dept === 'All' || p.category === dept) &&
      p.price >= lo && p.price <= hi &&
      (!q || [p.title, p.brand, p.category].filter(Boolean).join(' ').toLowerCase().includes(q)),
  )
  const by = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    discount: (a, b) => discountOf(b) - discountOf(a),
  }[sort]
  return by ? [...list].sort(by) : list
}
