import { createAsyncThunk, createSlice, nanoid } from '@reduxjs/toolkit'
import { authApi, productsApi, toApi } from '../api/endpoints'

/* ---------- Thunks: every call to the backend ---------- */
// A failed call becomes a plain object { message, status, details } that the UI can show.
const fail = (e) => ({ message: e.message || 'Something went wrong', status: e.status || 0, details: e.details })

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (_, { rejectWithValue }) => {
    try { return await productsApi.list() } catch (e) { return rejectWithValue(fail(e)) }
  },
  { condition: (_, { getState }) => getState().products.status !== 'loading' }, // never two loads at once
)

export const createProduct = createAsyncThunk('products/create', async (form, { getState, rejectWithValue }) => {
  try {
    const body = toApi(form)
    body.images = [body.imageUrl]
    return await productsApi.create(body, getState().auth.token)
  } catch (e) { return rejectWithValue(fail(e)) }
})

export const updateProduct = createAsyncThunk('products/update', async ({ id, data }, { getState, rejectWithValue }) => {
  try {
    const { auth, products } = getState()
    const body = toApi(data)
    const old = products.items.find((p) => p.id === id)
    if (old && old.imageUrl !== body.imageUrl) body.images = [body.imageUrl] // new main photo
    return await productsApi.update(id, body, auth.token)
  } catch (e) { return rejectWithValue(fail(e)) }
})

export const deleteProduct = createAsyncThunk('products/delete', async (id, { getState, rejectWithValue }) => {
  try {
    await productsApi.remove(id, getState().auth.token)
    return id
  } catch (e) { return rejectWithValue(fail(e)) }
})

export const registerUser = createAsyncThunk('auth/register', async (form, { rejectWithValue }) => {
  try { return await authApi.register({ name: form.name, email: form.email, password: form.password }) } catch (e) { return rejectWithValue(fail(e)) }
})

export const loginUser = createAsyncThunk('auth/login', async (form, { rejectWithValue }) => {
  try { return await authApi.login({ email: form.email, password: form.password }) } catch (e) { return rejectWithValue(fail(e)) }
})

/* ---------- Products (loaded from the database) ---------- */
const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], status: 'idle', error: null }, // status: idle | loading | succeeded | failed
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.status = 'loading'; s.error = null })
      .addCase(fetchProducts.fulfilled, (s, { payload }) => { s.status = 'succeeded'; s.items = payload })
      .addCase(fetchProducts.rejected, (s, { payload, error }) => { s.status = 'failed'; s.error = payload?.message || error.message })
      .addCase(createProduct.fulfilled, (s, { payload }) => { s.items.push(payload) })
      .addCase(updateProduct.fulfilled, (s, { payload }) => {
        const i = s.items.findIndex((p) => p.id === payload.id)
        if (i >= 0) s.items[i] = payload
      })
      .addCase(deleteProduct.fulfilled, (s, { payload }) => { s.items = s.items.filter((p) => p.id !== payload) })
  },
})

/* ---------- Auth (JWT) ---------- */
export const initialAuth = { token: null, user: null, status: 'idle', error: null }
const authPending = (s) => { s.status = 'loading'; s.error = null }
const authRejected = (s, { payload, error }) => { s.status = 'idle'; s.error = payload || { message: error.message } }
const isProtectedCall401 = (a) => [createProduct, updateProduct, deleteProduct].some((t) => t.rejected.match(a)) && a.payload?.status === 401

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuth,
  reducers: {
    logout: (s) => { s.token = null; s.user = null },
    clearAuthError: (s) => { s.error = null; s.status = 'idle' },
  },
  extraReducers: (b) => {
    b.addCase(loginUser.pending, authPending)
      .addCase(registerUser.pending, authPending)
      .addCase(loginUser.fulfilled, (s, { payload }) => { s.status = 'idle'; s.token = payload.token; s.user = payload.user })
      .addCase(registerUser.fulfilled, (s) => { s.status = 'idle' })
      .addCase(loginUser.rejected, authRejected)
      .addCase(registerUser.rejected, authRejected)
      // the server said "401": the token is missing, wrong or expired, so log the user out
      .addMatcher(isProtectedCall401, (s) => { s.token = null; s.user = null })
  },
})

/* ---------- Cart (stays in Redux, as TD-TP 2 asks) ---------- */
// Keep cart lines in line with the database: new price and stock, drop products that no longer exist.
const syncLines = (lines, products) => lines.flatMap((line) => {
  const p = products.find((x) => x.id === line.id)
  if (!p || p.stock <= 0) return []
  return [{ ...line, title: p.title, brand: p.brand, thumbnail: p.thumbnail, price: p.price, stock: p.stock, qty: Math.min(line.qty, p.stock) }]
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart(state, { payload: { product, qty = 1 } }) {
      const line = state.items.find((i) => i.id === product.id)
      if (line) line.qty = Math.min(line.qty + qty, product.stock)
      else {
        const { id, title, brand, thumbnail, price, stock } = product
        state.items.push({ id, title, brand, thumbnail, price, stock, qty: Math.min(qty, stock) })
      }
    },
    setQty(state, { payload: { id, qty } }) {
      if (qty <= 0) state.items = state.items.filter((i) => i.id !== id)
      else {
        const line = state.items.find((i) => i.id === id)
        if (line) line.qty = Math.min(qty, line.stock)
      }
    },
    removeFromCart(state, { payload }) { state.items = state.items.filter((i) => i.id !== payload) },
    clearCart(state) { state.items = [] },
  },
  extraReducers: (b) => {
    b.addCase(fetchProducts.fulfilled, (s, { payload }) => { s.items = syncLines(s.items, payload) })
      .addCase(updateProduct.fulfilled, (s, { payload }) => { s.items = s.items.flatMap((l) => (l.id === payload.id ? syncLines([l], [payload]) : [l])) })
      .addCase(deleteProduct.fulfilled, (s, { payload }) => { s.items = s.items.filter((l) => l.id !== payload) })
  },
})

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: [],
  reducers: {
    toggleFavorite: (state, { payload }) => (state.includes(payload) ? state.filter((id) => id !== payload) : [...state, payload]),
    clearFavorites: () => [],
  },
})

/* ---------- UI ---------- */
export const initialUi = { theme: 'dark', search: '', dept: 'All', sort: 'featured', priceMin: '', priceMax: '', cartOpen: false, favoritesOpen: false, filtersOpen: false, authOpen: false, adminOpen: false, productId: null, toast: null }

const uiSlice = createSlice({
  name: 'ui',
  initialState: initialUi,
  reducers: {
    toggleTheme: (s) => { s.theme = s.theme === 'dark' ? 'light' : 'dark' },
    setSearch: (s, { payload }) => { s.search = payload },
    setDept: (s, { payload }) => { s.dept = payload },
    setSort: (s, { payload }) => { s.sort = payload },
    setPriceMin: (s, { payload }) => { s.priceMin = String(payload).replace(/\D/g, '') },
    setPriceMax: (s, { payload }) => { s.priceMax = String(payload).replace(/\D/g, '') },
    resetFilters: (s) => { Object.assign(s, { search: '', dept: 'All', sort: 'featured', priceMin: '', priceMax: '' }) },
    openCart: (s) => { s.cartOpen = true; s.favoritesOpen = false; s.filtersOpen = false },
    openFavorites: (s) => { s.favoritesOpen = true; s.cartOpen = false; s.filtersOpen = false },
    openAuth: (s) => { s.authOpen = true; s.adminOpen = false; s.cartOpen = false; s.favoritesOpen = false; s.filtersOpen = false },
    openAdmin: (s) => { s.adminOpen = true; s.authOpen = false; s.cartOpen = false; s.favoritesOpen = false; s.filtersOpen = false },
    closeAdmin: (s) => { s.adminOpen = false },
    closePanels: (s) => { s.cartOpen = false; s.favoritesOpen = false; s.filtersOpen = false; s.authOpen = false; s.adminOpen = false },
    openFilters: (s) => { s.filtersOpen = true },
    closeFilters: (s) => { s.filtersOpen = false },
    openProduct: (s, { payload }) => { s.productId = payload },
    closeProduct: (s) => { s.productId = null },
    showToast: { reducer: (s, { payload }) => { s.toast = payload }, prepare: (message) => ({ payload: { id: nanoid(), message } }) },
    hideToast: (s) => { s.toast = null },
  },
  extraReducers: (b) => {
    // if the open product was deleted, close its window
    b.addCase(deleteProduct.fulfilled, (s, { payload }) => { if (s.productId === payload) s.productId = null })
  },
})

export const { addToCart, setQty, removeFromCart, clearCart } = cartSlice.actions
export const { toggleFavorite, clearFavorites } = favoritesSlice.actions
export const { logout, clearAuthError } = authSlice.actions
export const ui = uiSlice.actions
export const reducers = { cart: cartSlice.reducer, favorites: favoritesSlice.reducer, ui: uiSlice.reducer, products: productsSlice.reducer, auth: authSlice.reducer }
