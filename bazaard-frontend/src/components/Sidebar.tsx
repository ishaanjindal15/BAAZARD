import { useState } from 'react'
import { NavLink } from 'react-router-dom'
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
]

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true)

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
    </aside>
  )
}

export default Sidebar