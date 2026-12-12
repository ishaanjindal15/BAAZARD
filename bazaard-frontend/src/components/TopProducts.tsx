import styles from './TopProducts.module.css'

type Product = { name: string; price: string; sold: string; image: string }
function TopProducts({ data }: { data: Product[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Top Selling Products</h3>
        <a href="#" className={styles.viewAll}>View All</a>
      </div>

      <div className={styles.productsList}>
        {data.map((product: Product, index: number) => (
          <div key={index} className={styles.productItem}>
            <div className={styles.productImage}>
              {product.image}
            </div>
            <div className={styles.productInfo}>
              <p className={styles.productName}>{product.name}</p>
              <p className={styles.price}>{product.price}</p>
              <p className={styles.sold}>{product.sold}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TopProducts