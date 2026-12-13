import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext, type AuthContextValue } from './context/AuthContext'
import ProductForm from './components/ProductForm'
import Login from './pages/Login'
import Signup from './pages/Signup'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderWithAuth(page: ReactNode, auth: AuthContextValue) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={page} />
          <Route path="/seller/dashboard" element={<p>Seller dashboard</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

function createAuthContext(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    seller: null,
    loading: false,
    error: '',
    login: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

describe('authentication forms', () => {
  it('submits the login details and navigates to the seller dashboard', async () => {
    const login = vi.fn().mockResolvedValue(undefined)
    renderWithAuth(<Login />, createAuthContext({ login }))

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'seller@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('seller@example.com', 'password123')
      expect(screen.getByText('Seller dashboard')).toBeTruthy()
    })
  })

  it('shows login failures to the user', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Invalid email or password'))
    renderWithAuth(<Login />, createAuthContext({ login }))

    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('Invalid email or password')).toBeTruthy()
  })

  it('submits registration fields and navigates after success', async () => {
    const register = vi.fn().mockResolvedValue(undefined)
    renderWithAuth(<Signup />, createAuthContext({ register }))

    fireEvent.change(screen.getByPlaceholderText('Store name'), {
      target: { value: 'Sample Store' },
    })
    fireEvent.change(screen.getByPlaceholderText('Owner name'), {
      target: { value: 'Sample Seller' },
    })
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'seller@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }))

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith(
        'Sample Store',
        'Sample Seller',
        'seller@example.com',
        'password123',
      )
      expect(screen.getByText('Seller dashboard')).toBeTruthy()
    })
  })

  it('requires a product image before saving a listing', () => {
    const onSave = vi.fn()
    render(<ProductForm onSave={onSave} onClose={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Save product' }))

    expect(screen.getByText('Please upload a product image.')).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })
})
