const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/+$/, '').replace(/\/api$/, '')

export function getToken() {
  return localStorage.getItem('bazaard_token')
}

export function getSeller() {
  const value = localStorage.getItem('bazaard_seller')
  return value ? JSON.parse(value) : null
}

export function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function saveAuth(token: string, seller: unknown) {
  localStorage.setItem('bazaard_token', token)
  localStorage.setItem('bazaard_seller', JSON.stringify(seller))
}

export function logout() {
  localStorage.removeItem('bazaard_token')
  localStorage.removeItem('bazaard_seller')
}

export async function authRequest(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {})
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const authEndpoint = /^\/api\/auth\/(login|register)\/?(?:\?|$)/.test(path)
    if (response.status === 401 && token && !authEndpoint) {
      logout()
      window.location.replace('/login')
      throw new Error('Your session expired. Please sign in again.')
    }

    throw new Error(data.message || 'Request failed.')
  }
  return data
}
