const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/+$/, '').replace(/\/api$/, '')

export async function authRequest<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {})

  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, credentials: 'include', headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const authEndpoint = /^\/api\/auth\/(login|register)\/?(?:\?|$)/.test(path)
    if (response.status === 401 && !authEndpoint) {
      window.location.replace('/login')
      throw new Error('Your session expired. Please sign in again.')
    }

    throw new Error(data.message || 'Request failed.')
  }
  return data as T
}
