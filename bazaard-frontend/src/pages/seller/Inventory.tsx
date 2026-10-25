import { useEffect, useMemo, useState } from 'react'
import { getProducts, updateProductStock } from '../../services/productService'
import type { Product, ProductStatus } from '../../types/product'
import styles from './Inventory.module.css'

function getStatus(stock: number): ProductStatus {
  if (stock === 0) return 'Out of Stock'
  if (stock <= 10) return 'Low Stock'
  return 'In Stock'
}

function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = async () => {
    try {
      setLoading(true)
      const response = await getProducts({ page: 1, limit: 50 })
      setProducts(response.products)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  const updateStock = async (productId: string, nextStock: number) => {
    try {
      await updateProductStock(productId, nextStock)
      await loadProducts()
    } catch (stockError) {
      setError(stockError instanceof Error ? stockError.message : 'Unable to update stock')
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const status = getStatus(Number(product.stock || 0))
      const nameText = `${product.name || ''}`.toLowerCase()
      const categoryText = `${product.category || ''}`.toLowerCase()
      const matchesSearch = nameText.includes(search.toLowerCase()) || categoryText.includes(search.toLowerCase())
      const matchesFilter = filter === 'All' || status === filter
      return matchesSearch && matchesFilter
    })
  }, [products, search, filter])

  const totalProducts = products.length
  const inStock = products.filter((product) => getStatus(Number(product.stock || 0)) === 'In Stock').length
  const lowStock = products.filter((product) => getStatus(Number(product.stock || 0)) === 'Low Stock').length
  const outOfStock = products.filter((product) => getStatus(Number(product.stock || 0)) === 'Out of Stock').length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Inventory</h1>
          <p>Manage your product stock and inventory levels.</p>
        </div>

        <button className={styles.addButton}>+ Add Product</button>
      </div>

      {error && <p>{error}</p>}

      <div className={styles.stats}>
        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.purple}`}>📦</div>
          <div>
            <p>Total Products</p>
            <h2>{totalProducts}</h2>
            <span>All products</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.green}`}>✓</div>
          <div>
            <p>In Stock</p>
            <h2>{inStock}</h2>
            <span className={styles.success}>Available products</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.orange}`}>!</div>
          <div>
            <p>Low Stock</p>
            <h2>{lowStock}</h2>
            <span className={styles.warning}>Needs attention</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.red}`}>×</div>
          <div>
            <p>Out of Stock</p>
            <h2>{outOfStock}</h2>
            <span className={styles.danger}>Restock required</span>
          </div>
        </div>
      </div>

      <div className={styles.inventorySection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Product Inventory</h2>
            <p>View and update stock quantities.</p>
          </div>

          <div className={styles.actions}>
            <input type="search" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          {loading ? (
            <p>Loading inventory...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Update Stock</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStatus(Number(product.stock || 0))
                  return (
                    <tr key={product.id || product._id || product.name}>
                      <td>
                        <strong>{product.name}</strong>
                      </td>

                      <td>{product.category}</td>

                      <td>₹{Number(product.price || 0).toLocaleString('en-IN')}</td>

                      <td>
                        <strong>{product.stock}</strong>
                      </td>

                      <td>
                        <span className={`${styles.status} ${status === 'In Stock' ? styles.inStock : status === 'Low Stock' ? styles.lowStock : styles.outOfStock}`}>
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className={styles.stockActions}>
                          <button onClick={() => void updateStock(String(product.id || product._id), Math.max(0, Number(product.stock || 0) - 1))} disabled={Number(product.stock || 0) === 0}>−</button>
                          <button onClick={() => void updateStock(String(product.id || product._id), Number(product.stock || 0) + 1)}>+</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}

          {!loading && filteredProducts.length === 0 && <div className={styles.empty}>No products found.</div>}
        </div>
      </div>
    </div>
  )
}

export default Inventory
