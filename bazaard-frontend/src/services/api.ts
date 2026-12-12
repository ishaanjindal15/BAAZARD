import { getToken, logout } from './auth'

const DEFAULT_API_URL = 'http://localhost:5001/api'
const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || DEFAULT_API_URL

export const API_URL = API_BASE_URL

export type ApiRequestInit = Omit<RequestInit, 'body'> & {
  body?: BodyInit | Record<string, unknown> | null
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, options: ApiRequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {})
  const token = getToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (!(options.body instanceof FormData) && !(options.body instanceof Blob) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...options,
    credentials: 'include',
    headers,
    body:
      options.body instanceof FormData || options.body instanceof Blob || typeof options.body === 'string'
        ? (options.body as BodyInit)
        : options.body
          ? JSON.stringify(options.body)
          : undefined,
  })

  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  if (!response.ok) {
    const authEndpoint = /^\/auth\/(login|register)\/?(?:\?|$)/.test(path)
    if (response.status === 401 && token && !authEndpoint) {
      logout()
      window.location.replace('/login')
      throw new ApiError('Your session expired. Please sign in again.', response.status)
    }

    throw new ApiError(payload?.message || payload?.error || 'Request failed', response.status)
  }

  return payload as T
}

export default request
