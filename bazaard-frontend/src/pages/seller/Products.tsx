import { useEffect, useState } from 'react'
import ProductTable from '../../components/ProductTable'
import ProductForm from '../../components/ProductForm'
import { createProduct, getProducts } from '../../services/productService'
import type { Product } from '../../types/product'
import styles from './Products.module.css'

function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = async () => {
    try {
      setLoading(true)
      const response = await getProducts({ page: 1, limit: 50 })
      setProducts(response.products)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  async function handleAddProduct(newProduct: Partial<Product>) {
    try {
      await createProduct({
        ...newProduct,
        price: Number(newProduct.price || 0),
        stock: Number(newProduct.stock || 0),
      })
      await loadProducts()
      setShowForm(false)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save product')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Products</h1>
          <p className={styles.subtitle}>Manage your product listings</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowForm(true)}>
          + Add Product
        </button>
      </div>

      {error && <p>{error}</p>}
      {loading ? (
        <p>Loading products...</p>
      ) : (
        <ProductTable products={products} />
      )}

      {showForm && (
        <ProductForm onSave={handleAddProduct} onClose={() => setShowForm(false)} />
      )}
    </div>
  )
}

export default Products