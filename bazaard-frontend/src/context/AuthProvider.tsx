import { useEffect, useState, type ReactNode } from 'react'
import type { Seller } from '../types/seller'
import request, { ApiError } from '../services/api'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [seller, setSeller] = useState<Seller | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    request<{ seller: Seller }>('/auth/me')
      .then((response) => {
        if (!active) return
        setSeller(response.seller)
      })
      .catch((loadError: unknown) => {
        if (!active) return
        if (!(loadError instanceof ApiError && loadError.status === 401)) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to check your sign-in status')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (email: string, password: string) => {
    const response = await request<{ seller: Seller }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    setSeller(response.seller)
    setError('')
  }

  const register = async (storeName: string, ownerName: string, email: string, password: string) => {
    const response = await request<{ seller: Seller }>('/auth/register', {
      method: 'POST',
      body: { storeName, ownerName, email, password },
    })
    setSeller(response.seller)
    setError('')
  }

  const logout = async () => {
    await request('/auth/logout', { method: 'POST' })
    setSeller(null)
  }

  return (
    <AuthContext.Provider value={{ seller, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
