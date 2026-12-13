
import { useEffect, useState } from 'react'
import ProductForm from '../../components/ProductForm'
import ProductTable from '../../components/ProductTable'
import { createProduct, fetchProducts } from '../../services/productService'
import type { ProductCategory, ProductRow } from '../../types/product'
import styles from './Products.module.css'

export default function Products() {
  const [showForm, setShowForm] = useState(false)
  const [products, setProducts] = useState<ProductRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadProducts() {
    try {
      setError('')
      const result = await fetchProducts()
      setProducts(result)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load products.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    fetchProducts()
      .then((result) => {
        if (active) setProducts(result)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load products.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleAddProduct(newProduct: {
    category: ProductCategory
    name: string
    brand: string
    model: string
    description: string
    price: number
    quantity: number
    attributes: Record<string, string>
    image: File
    imagePreview: string
  }) {
    try {
      setError('')

      const attributes = {
        ...newProduct.attributes,
        ...(newProduct.brand ? { brand: newProduct.brand } : {}),
        ...(newProduct.model ? { model: newProduct.model } : {}),
      }

      await createProduct({
        category: newProduct.category,
        name: newProduct.name,
        description: newProduct.description,
        price: newProduct.price,
        quantity: newProduct.quantity,
        attributes,
        image: newProduct.image,
      })

      await loadProducts()
      setShowForm(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save the product.',
      )
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Products</h1>
          <p>Create and manage your product listings.</p>
        </div>

        <button
          type="button"
          className={styles.addButton}
          onClick={() => setShowForm(true)}
        >
          + Add Product
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: '#dc2626', marginBottom: '16px' }}>
          {error}
        </p>
      )}

      {showForm && (
        <ProductForm
          onSave={handleAddProduct}
          onClose={() => setShowForm(false)}
        />
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <ProductTable products={products} />
      )}
    </div>
  )
}
