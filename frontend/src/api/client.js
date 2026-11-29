// One place that talks HTTP. Components never call fetch directly.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, details) {
    super(message)
    this.status = status // 0 = the server could not be reached
    this.details = details
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}` // the JWT, sent on protected requests

  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000), // do not wait forever
    })
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0)
  }

  let data = null
  try { data = await res.json() } catch { /* empty or not JSON */ }

  if (!res.ok) {
    const e = data?.error // the backend always answers { error: { status, message, details } }
    throw new ApiError(e?.message || `Request failed (${res.status})`, res.status, e?.details)
  }
  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body, token) => request(path, { method: 'POST', body, token }),
  put: (path, body, token) => request(path, { method: 'PUT', body, token }),
  del: (path, token) => request(path, { method: 'DELETE', token }),
}
