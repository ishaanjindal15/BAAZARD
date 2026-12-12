import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authRequest, saveAuth } from '../services/auth'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    try {
      const data = await authRequest('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      saveAuth(data.token, data.seller)
      navigate('/seller/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    }
  }

  return (
    <main style={{ maxWidth: 420, margin: '80px auto', padding: 24 }}>
      <h1>Seller Login</h1>
      <form onSubmit={submit}>
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: '#dc2626' }}>{error}</p>}
        <button type="submit" style={{ padding: '10px 16px' }}>Login</button>
      </form>
      <p>New seller? <Link to="/signup">Create an account</Link></p>
    </main>
  )
}
