import styles from './InventoryAlerts.module.css'

type InventoryAlert = {
  product: string
  stock: number
  status: string
}

function InventoryAlerts({ data = [] }: { data?: InventoryAlert[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Inventory Alert</h3>
        <a href="#" className={styles.viewAll}>View All</a>
      </div>

      <div className={styles.alertsList}>
        {data.length === 0 ? (
          <p>No inventory alerts.</p>
        ) : (
          data.map((alert, index) => (
            <div key={`${alert.product}-${index}`} className={styles.alertItem}>
              <div className={styles.productInfo}>
                <p className={styles.productName}>{alert.product}</p>
                <p className={styles.stock}>Stock: {alert.stock}</p>
              </div>
              <span className={styles.badge}>{alert.status}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default InventoryAlerts