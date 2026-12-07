import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import styles from './Sidebar.module.css'

const links = [
  { label: 'Dashboard', path: '/seller/dashboard' },
  { label: 'Products', path: '/seller/products' },
  { label: 'Inventory', path: '/seller/inventory' },
  { label: 'Orders', path: '/seller/orders' },
  { label: 'Payments', path: '/seller/payments' },
  { label: 'Analytics', path: '/seller/analytics' },
  { label: 'Returns', path: '/seller/returns' },
  { label: 'Marketing', path: '/seller/marketing' },
  { label: 'Settings', path: '/seller/settings' },
]

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true)
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out')
    }
  }

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={styles.toggleBtn}
      >
        ☰
      </button>

      <h2 className={styles.logo}>BAZAARD</h2>

      <nav className={styles.nav}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            <span className={styles.label}>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      {logoutError && <p role="alert">{logoutError}</p>}
      <button type="button" className={styles.logout} onClick={handleLogout}>
        Sign out
      </button>
    </aside>
  )
}

export default Sidebar
