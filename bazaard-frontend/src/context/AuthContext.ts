import { createContext } from 'react'
import type { Seller } from '../types/seller'

export type AuthContextValue = {
  seller: Seller | null
  loading: boolean
  error: string
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
