import { useEffect, useMemo, useState } from 'react'
import styles from './Inventory.module.css'
import { authRequest } from '../../services/auth'

interface Product {
  product_id: number
  name: string
  category: string
  price: number
  quantity: number
  status: 'In Stock' | 'Low Stock' | 'Out of Stock'
}

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  async function loadInventory() {
    try {
      setError('')
      const data = await authRequest<{ products: Product[] }>('/api/inventory')
      setProducts(data.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load inventory.')
    }
  }

  useEffect(() => {
    let active = true

    authRequest<{ products: Product[] }>('/api/inventory')
      .then((data) => {
        if (active) setProducts(data.products)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load inventory.')
      })

    return () => {
      active = false
    }
  }, [])

  async function updateStock(product: Product, quantity: number) {
    try {
      await authRequest(`/api/inventory/${product.product_id}/stock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      })
      await loadInventory()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update stock.')
    }
  }

  const filtered = useMemo(() => products.filter((product) =>
    (filter === 'All' || product.status === filter) &&
    product.name.toLowerCase().includes(search.toLowerCase())
  ), [products, filter, search])
  const low = products.filter((product) => product.status === 'Low Stock').length
  const out = products.filter((product) => product.status === 'Out of Stock').length

  return (
    <div className={styles.page}>
      <div className={styles.header}><div><h1>Inventory</h1><p>Manage product stock and inventory levels.</p></div></div>
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      <div className={styles.stats}>
        <div className={styles.card}><p>Total Products</p><h2>{products.length}</h2></div>
        <div className={styles.card}><p>In Stock</p><h2>{products.filter((p) => p.status === 'In Stock').length}</h2></div>
        <div className={styles.card}><p>Low Stock</p><h2>{low}</h2></div>
        <div className={styles.card}><p>Out of Stock</p><h2>{out}</h2></div>
      </div>
      <div className={styles.inventorySection}>
        <div className={styles.sectionHeader}>
          <h2>Product Inventory</h2>
          <div className={styles.actions}>
            <input type="search" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option><option>In Stock</option><option>Low Stock</option><option>Out of Stock</option>
            </select>
          </div>
        </div>
        <div className={styles.tableWrapper}>
          <table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Update Stock</th></tr></thead>
            <tbody>{filtered.map((product) => (
              <tr key={product.product_id}>
                <td><strong>{product.name}</strong></td><td>{product.category}</td>
                <td>₹{Number(product.price).toLocaleString('en-IN')}</td><td>{product.quantity}</td>
                <td>{product.status}</td>
                <td><button disabled={product.quantity === 0} onClick={() => updateStock(product, product.quantity - 1)}>−</button> <button onClick={() => updateStock(product, product.quantity + 1)}>+</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className={styles.empty}>No products found.</div>}
        </div>
      </div>
    </div>
  )
}
