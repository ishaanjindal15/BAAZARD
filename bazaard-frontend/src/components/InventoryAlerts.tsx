import styles from './InventoryAlerts.module.css'

type Alert = { product: string; stock: number; status: string }
function InventoryAlerts({ data }: { data: Alert[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Inventory Alert</h3>
        <a href="#" className={styles.viewAll}>View All</a>
      </div>

      <div className={styles.alertsList}>
        {data.map((alert: Alert, index: number) => (
          <div key={index} className={styles.alertItem}>
            <div className={styles.productInfo}>
              <p className={styles.productName}>{alert.product}</p>
              <p className={styles.stock}>Stock: {alert.stock}</p>
            </div>
            <span className={styles.badge}>{alert.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default InventoryAlerts