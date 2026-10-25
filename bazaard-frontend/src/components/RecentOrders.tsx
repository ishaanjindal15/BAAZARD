import styles from './RecentOrders.module.css'

type RecentOrder = {
  id: string
  date: string
  amount: string
  status: string
}

function RecentOrders({ data = [] }: { data?: RecentOrder[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Recent Orders</h3>
        <a href="#" className={styles.viewAll}>View All</a>
      </div>

      {data.length === 0 ? (
        <p>No recent orders.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((order) => (
              <tr key={order.id}>
                <td className={styles.orderId}>{order.id}</td>
                <td>{order.date}</td>
                <td>{order.amount}</td>
                <td>
                  <span className={`${styles.status} ${styles[order.status.toLowerCase()]}`}>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default RecentOrders