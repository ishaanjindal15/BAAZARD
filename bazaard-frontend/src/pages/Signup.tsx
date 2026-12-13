import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Signup() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [storeName, setStoreName] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    try {
      await register(storeName, ownerName, email, password)
      navigate('/seller/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.')
    }
  }

  return (
    <main style={{ maxWidth: 420, margin: '80px auto', padding: 24 }}>
      <h1>Create Seller Account</h1>
      <form onSubmit={submit}>
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} placeholder="Store name" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} placeholder="Owner name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={{ display: 'block', width: '100%', marginBottom: 12, padding: 10 }} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p style={{ color: '#dc2626' }}>{error}</p>}
        <button type="submit" style={{ padding: '10px 16px' }}>Create Account</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </main>
  )
}
