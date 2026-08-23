import { useState } from 'react'
import ProductTable from '../../components/ProductTable'
import ProductForm from '../../components/ProductForm'
import styles from './Products.module.css'

const initialProducts = [
  { id: 1, name: 'Wireless Earbuds', price: '₹3,999', stock: 8, category: 'Electronics' },
  { id: 2, name: 'Smart Watch', price: '₹2,499', stock: 12, category: 'Electronics' },
  { id: 3, name: 'Backpack', price: '₹1,299', stock: 5, category: 'Bags' },
  { id: 4, name: 'Sneakers', price: '₹2,999', stock: 15, category: 'Footwear' },
]

function Products() {
  const [products, setProducts] = useState(initialProducts)
  const [showForm, setShowForm] = useState(false)

  function handleAddProduct(newProduct) {
    const productWithId = { ...newProduct, id: products.length + 1 }
    setProducts([...products, productWithId])
    setShowForm(false)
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

      <ProductTable products={products} />

      {showForm && (
        <ProductForm onSave={handleAddProduct} onClose={() => setShowForm(false)} />
      )}
    </div>
  )
}

export default Products