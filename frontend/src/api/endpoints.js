import { api } from './client'

// The API says name / imageUrl. The React components (from TD-TP 2) say title / thumbnail.
// We translate here, once, so no component has to change. ids become strings for every backend.
export const fromApi = (p) => ({
  ...p,
  id: String(p.id),
  title: p.name,
  thumbnail: p.imageUrl,
  oldPrice: p.oldPrice ?? undefined,
  images: Array.isArray(p.images) ? p.images : [],
})

const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v))

// Form values (all strings) -> JSON body for the API
export function toApi(f) {
  return {
    name: f.name.trim(),
    description: f.description.trim(),
    price: num(f.price),
    category: f.category,
    imageUrl: f.imageUrl.trim(),
    stock: num(f.stock),
    brand: f.brand.trim(),
    oldPrice: num(f.oldPrice) ?? null,
  }
}

const enc = encodeURIComponent

export const productsApi = {
  list: async () => (await api.get('/products')).products.map(fromApi),
  create: async (body, token) => fromApi((await api.post('/products', body, token)).product),
  update: async (id, body, token) => fromApi((await api.put(`/products/${enc(id)}`, body, token)).product),
  remove: (id, token) => api.del(`/products/${enc(id)}`, token),
}

export const authApi = {
  register: async (body) => (await api.post('/auth/register', body)).user,
  login: (body) => api.post('/auth/login', body), // { token, user, ... }
}
