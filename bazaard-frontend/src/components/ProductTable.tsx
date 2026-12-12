
import { useState } from 'react'
import type { ProductRow } from '../types/product'
import styles from './ProductTable.module.css'

interface ProductTableProps {
  products: ProductRow[]
}

export default function ProductTable({ products }: ProductTableProps) {
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null)

  function formatAttribute(key: string) {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  }

  return (
    <>
      <div className={styles.tableContainer}>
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
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.emptyState}>
                  No products yet. Click "+ Add Product" to create your first listing.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.product_id}>
                  <td><strong>{product.name}</strong></td>
                  <td className={styles.category}>{product.category}</td>
                  <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                  <td>{product.quantity}</td>
                  <td>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => setSelectedProduct(product)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedProduct && (
        <div
          className={styles.overlay}
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <h2>Product details</h2>
                <p>Complete product listing and specifications</p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.productOverview}>
                <div className={styles.imageContainer}>
                  {selectedProduct.image ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                    />
                  ) : (
                    <span>No image available</span>
                  )}
                </div>

                <div className={styles.productInfo}>
                  <span className={styles.categoryBadge}>
                    {selectedProduct.category}
                  </span>

                  <h3>{selectedProduct.name}</h3>

                  <p className={styles.price}>
                    ₹{Number(selectedProduct.price).toLocaleString('en-IN')}
                  </p>

                  <p className={styles.stock}>
                    Available quantity: <strong>{selectedProduct.quantity}</strong>
                  </p>

                  <p className={styles.productId}>
                    Product ID: {selectedProduct.product_id}
                  </p>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Product description</h3>
                <p className={styles.description}>
                  {selectedProduct.description || 'No description available.'}
                </p>
              </div>

              <div className={styles.section}>
                <h3>Product specifications</h3>

                {Object.keys(selectedProduct.attributes || {}).length > 0 ? (
                  <div className={styles.attributesGrid}>
                    {Object.entries(selectedProduct.attributes || {}).map(
                      ([key, value]) => (
                        <div className={styles.attribute} key={key}>
                          <span>{formatAttribute(key)}</span>
                          <strong>{value}</strong>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className={styles.noAttributes}>
                    No additional specifications available.
                  </p>
                )}
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.doneButton}
                  onClick={() => setSelectedProduct(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
