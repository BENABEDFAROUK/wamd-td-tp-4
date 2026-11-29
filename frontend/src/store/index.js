import { configureStore } from '@reduxjs/toolkit'
import { reducers, initialUi, initialAuth } from './slices'

const KEY = 'phonex:v1'

// A saved token is only reused if it has not expired yet.
function tokenIsValid(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp !== 'number' || payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
    const items = Array.isArray(raw.cart) ? raw.cart.filter((i) => i && i.id && i.qty > 0 && i.price > 0) : []
    const favorites = Array.isArray(raw.favorites) ? raw.favorites.filter((id) => typeof id === 'string') : []
    const theme = raw.theme === 'light' ? 'light' : 'dark'
    const loggedIn = typeof raw.token === 'string' && raw.user && tokenIsValid(raw.token)
    const auth = loggedIn ? { ...initialAuth, token: raw.token, user: raw.user } : initialAuth
    return { cart: { items }, favorites, ui: { ...initialUi, theme }, auth }
  } catch {
    return undefined
  }
}

export const store = configureStore({ reducer: reducers, preloadedState: load() })

store.subscribe(() => {
  const { cart, favorites, ui, auth } = store.getState()
  try { localStorage.setItem(KEY, JSON.stringify({ cart: cart.items, favorites, theme: ui.theme, token: auth.token, user: auth.user })) } catch { /* storage blocked */ }
})
