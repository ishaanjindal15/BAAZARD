import { useEffect, useMemo, useState } from 'react'
import { getOrders, updateOrderStatus } from '../../services/orderService'
import type { Order, OrderStatus } from '../../types/order'
import styles from './Orders.module.css'

const getOrderProductLabel = (order: Order) => {
  const productNames = order.items?.map((item) => item.name).filter(Boolean)
  return productNames?.length ? productNames.join(', ') : 'No product listed'
}

function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = async () => {
    try {
      setLoading(true)
      const response = await getOrders({ page: 1, limit: 50 })
      setOrders(response.orders)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadOrders()
  }, [])

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status)
      await loadOrders()
      setSelectedOrder(null)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update order status')
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = search.toLowerCase()
      const productText = getOrderProductLabel(order).toLowerCase()
      const matchesSearch =
        order.id?.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query) ||
        productText.includes(query)

      const matchesFilter = filter === 'All' || order.status === filter
      return matchesSearch && matchesFilter
    })
  }, [orders, search, filter])

  const totalOrders = orders.length
  const pendingOrders = orders.filter((order) => order.status === 'Pending').length
  const processingOrders = orders.filter((order) => order.status === 'Processing' || order.status === 'Shipped').length
  const deliveredOrders = orders.filter((order) => order.status === 'Delivered').length
  const cancelledOrders = orders.filter((order) => order.status === 'Cancelled').length
  const totalRevenue = orders.reduce((total, order) => total + Number(order.totalAmount || 0), 0)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Orders</h1>
          <p>Manage customer orders, payments and delivery status.</p>
        </div>

        <button className={styles.exportButton}>↓ Export Orders</button>
      </div>

      {error && <p>{error}</p>}

      <div className={styles.stats}>
        <div className={styles.card}><div className={`${styles.icon} ${styles.purple}`}>📦</div><div><p>Total Orders</p><h2>{totalOrders}</h2><span>All orders</span></div></div>
        <div className={styles.card}><div className={`${styles.icon} ${styles.orange}`}>⏳</div><div><p>Pending</p><h2>{pendingOrders}</h2><span className={styles.warning}>Needs attention</span></div></div>
        <div className={styles.card}><div className={`${styles.icon} ${styles.blue}`}>🚚</div><div><p>Processing</p><h2>{processingOrders}</h2><span>In delivery process</span></div></div>
        <div className={styles.card}><div className={`${styles.icon} ${styles.green}`}>✓</div><div><p>Delivered</p><h2>{deliveredOrders}</h2><span className={styles.success}>Successfully delivered</span></div></div>
      </div>

      <div className={styles.summary}>
        <div><span>Total Revenue</span><strong>₹{totalRevenue.toLocaleString('en-IN')}</strong></div>
        <div><span>Cancelled Orders</span><strong>{cancelledOrders}</strong></div>
        <div><span>Paid Orders</span><strong>{orders.filter((order) => order.paymentStatus === 'Paid').length}</strong></div>
      </div>

      <div className={styles.ordersSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>All Orders</h2>
            <p>Track and manage your customer orders.</p>
          </div>

          <div className={styles.actions}>
            <input type="search" placeholder="Search orders..." value={search} onChange={(event) => setSearch(event.target.value)} />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          {loading ? (
            <p>Loading orders...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const productLabel = getOrderProductLabel(order)
                  const paymentStatus = order.paymentStatus || 'Pending'
                  return (
                    <tr key={order.id || order._id}>
                      <td><strong>{order.id || order._id}</strong></td>
                      <td>
                        <div className={styles.customer}>
                          <div className={styles.avatar}>{order.customerName.charAt(0).toUpperCase()}</div>
                          <div>
                            <strong>{order.customerName}</strong>
                            <small>{order.customerEmail}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={styles.product}>
                          <strong>{productLabel}</strong>
                          <small>Qty: {order.items.reduce((sum, item) => sum + item.quantity, 0)}</small>
                        </div>
                      </td>
                      <td><strong>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong></td>
                      <td>
                        <span className={`${styles.payment} ${paymentStatus === 'Paid' ? styles.paid : paymentStatus === 'Pending' ? styles.paymentPending : styles.failed}`}>
                          {paymentStatus}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN')}</td>
                      <td>
                        <span className={`${styles.status} ${order.status === 'Delivered' ? styles.delivered : order.status === 'Processing' ? styles.processing : order.status === 'Shipped' ? styles.shipped : order.status === 'Pending' ? styles.pending : styles.cancelled}`}>
                          {order.status}
                        </span>
                      </td>
                      <td><button className={styles.viewButton} onClick={() => setSelectedOrder(order)}>View</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}

          {!loading && filteredOrders.length === 0 && <div className={styles.empty}>No orders found.</div>}
        </div>
      </div>

      {selectedOrder && (
        <div className={styles.overlay} onClick={() => setSelectedOrder(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.id || selectedOrder._id}</p>
              </div>
              <button className={styles.close} onClick={() => setSelectedOrder(null)}>×</button>
            </div>

            <div className={styles.details}>
              <div className={styles.detailBlock}><span>Customer</span><strong>{selectedOrder.customerName}</strong><small>{selectedOrder.customerEmail}</small></div>
              <div className={styles.detailBlock}><span>Products</span><strong>{getOrderProductLabel(selectedOrder)}</strong><small>Qty: {selectedOrder.items.reduce((sum, item) => sum + item.quantity, 0)}</small></div>
              <div className={styles.detailBlock}><span>Amount</span><strong>₹{Number(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}</strong></div>
              <div className={styles.detailBlock}><span>Payment</span><strong>{selectedOrder.paymentStatus || 'Pending'}</strong></div>
              <div className={styles.detailBlock}><span>Order Date</span><strong>{new Date(selectedOrder.createdAt || Date.now()).toLocaleDateString('en-IN')}</strong></div>
            </div>

            <div className={styles.statusSection}>
              <label>Update Order Status</label>
              <select value={selectedOrder.status} onChange={(event) => void updateStatus(String(selectedOrder.id || selectedOrder._id), event.target.value as OrderStatus)}>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <button className={styles.doneButton} onClick={() => setSelectedOrder(null)}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders