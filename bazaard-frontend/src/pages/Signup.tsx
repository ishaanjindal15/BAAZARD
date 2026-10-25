 import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import styles from './Auth.module.css'

function Signup() {
  const { seller, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (seller) return <Navigate to="/seller/dashboard" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(name, email, password)
      navigate('/seller/dashboard', { replace: true })
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Unable to create account')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>Create your seller account</h1>
        <p className={styles.subtitle}>Get started with your BAAZARD dashboard.</p>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            Name
            <input className={styles.input} autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className={styles.field}>
            Email
            <input className={styles.input} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className={styles.field}>
            Password
            <input className={styles.input} type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className={styles.message} role="alert">{error}</p>}
          <button className={styles.button} type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className={styles.footer}>Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  )
}

export default Signup