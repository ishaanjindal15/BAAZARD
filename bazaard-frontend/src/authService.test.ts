import { afterEach, describe, expect, it, vi } from 'vitest'
import { authRequest } from './services/auth'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('authRequest', () => {
  it('sends credentials and returns a successful response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ seller: { id: 7 } }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const response = await authRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'seller@example.com', password: 'password123' }),
    })

    expect(response).toEqual({ seller: { id: 7 } })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5001/api/auth/login',
      expect.objectContaining({ credentials: 'include' }),
    )
  })

  it('surfaces API errors to the caller', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Invalid email or password' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(authRequest('/api/auth/login')).rejects.toThrow('Invalid email or password')
  })
})
