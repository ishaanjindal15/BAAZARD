import type { Product } from '../types/product'
import styles from './ProductTable.module.css'

type ProductTableProps = {
  products: Product[]
}

const formatPrice = (price: number | string) => {
  const numeric = Number(price)
  return Number.isFinite(numeric) ? `₹${numeric.toLocaleString('en-IN')}` : String(price)
}

function ProductTable({ products }: ProductTableProps) {
  if (products.length === 0) {
    return <div className={styles.container}><p>No products found.</p></div>
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id || product._id || product.name}>
              <td className={styles.name}>{product.name}</td>
              <td>{product.category}</td>
              <td>{formatPrice(product.price)}</td>
              <td>{product.stock}</td>
              <td>
                <button className={styles.editBtn}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductTable