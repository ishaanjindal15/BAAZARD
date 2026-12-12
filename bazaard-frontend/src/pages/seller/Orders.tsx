import { useEffect, useMemo, useState } from 'react'
import styles from './Orders.module.css'
import { authRequest } from '../../services/auth'

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<any>(null)
  const [error, setError] = useState('')

  async function loadOrders() {
    try {
      setError('')
      const data = await authRequest('/api/orders')
      setOrders(data.orders)
      setStats(data.stats)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load orders.')
    }
  }
  useEffect(() => { loadOrders() }, [])

  async function updateStatus(orderId: number, status: string) {
    try {
      await authRequest(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      await loadOrders()
      setSelected(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update order.')
    }
  }

  const filtered = useMemo(() => orders.filter((order) => {
    const text = search.toLowerCase()
    return (filter === 'All' || order.status === filter) &&
      (`${order.order_number} ${order.customer_name} ${order.customer_email}`).toLowerCase().includes(text)
  }), [orders, search, filter])

  return (
    <div className={styles.page}>
      <div className={styles.header}><div><h1>Orders</h1><p>Manage customer orders and delivery status.</p></div></div>
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      <div className={styles.stats}>
        <div className={styles.card}><p>Total Orders</p><h2>{stats.total || 0}</h2></div>
        <div className={styles.card}><p>Pending</p><h2>{stats.pending || 0}</h2></div>
        <div className={styles.card}><p>Processing / Shipped</p><h2>{stats.processing || 0}</h2></div>
        <div className={styles.card}><p>Delivered</p><h2>{stats.delivered || 0}</h2></div>
      </div>
      <div className={styles.summary}><div><span>Total Revenue</span><strong>₹{Number(stats.revenue || 0).toLocaleString('en-IN')}</strong></div><div><span>Cancelled</span><strong>{stats.cancelled || 0}</strong></div></div>
      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}><h2>All Orders</h2><div className={styles.actions}>
          <input type="search" placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option><option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select>
        </div></div>
        <div className={styles.tableWrapper}>
          <table><thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Amount</th><th>Payment</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>{filtered.map((order) => (
              <tr key={order.order_id}>
                <td><strong>{order.order_number}</strong></td><td><strong>{order.customer_name}</strong><br /><small>{order.customer_email}</small></td>
                <td>{order.items?.map((item: any) => item.product_name).join(', ')}</td>
                <td>₹{Number(order.total_amount).toLocaleString('en-IN')}</td><td>{order.payment_status}</td>
                <td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td><td>{order.status}</td>
                <td><button className={styles.viewButton} onClick={() => setSelected(order)}>View</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className={styles.empty}>No orders available.</div>}
        </div>
      </div>
      {selected && <div className={styles.overlay} onClick={() => setSelected(null)}><div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}><h2>Order Details</h2><button onClick={() => setSelected(null)}>×</button></div>
        <p><strong>{selected.order_number}</strong></p><p>{selected.customer_name} — {selected.customer_email}</p>
        <label>Update Order Status</label>
        <select value={selected.status} onChange={(e) => updateStatus(selected.order_id, e.target.value)}><option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select>
      </div></div>}
    </div>
  )
}
