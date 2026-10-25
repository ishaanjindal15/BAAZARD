import { useState } from 'react'
import styles from './Returns.module.css'

type ReturnStatus = 'Pending' | 'Approved' | 'Rejected' | 'Refunded' | 'Picked Up'

interface ReturnRequest {
  id: string
  orderId: string
  customer: string
  product: string
  reason: string
  amount: string
  date: string
  status: ReturnStatus
}

function Returns() {
  const [returns, setReturns] = useState<ReturnRequest[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null)

  const filteredReturns = returns.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.orderId.toLowerCase().includes(search.toLowerCase()) ||
      item.customer.toLowerCase().includes(search.toLowerCase()) ||
      item.product.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === 'All' || item.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const updateStatus = (id: string, newStatus: ReturnStatus) => {
    setReturns((current) => current.map((item) => (item.id === id ? { ...item, status: newStatus } : item)))
    setSelectedReturn(null)
  }

  const pending = returns.filter((item) => item.status === 'Pending').length
  const approved = returns.filter((item) => item.status === 'Approved' || item.status === 'Picked Up').length
  const refunded = returns.filter((item) => item.status === 'Refunded').length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Returns</h1>
          <p>Manage customer return and refund requests.</p>
        </div>
        <button className={styles.policyBtn}>Return Policy</button>
      </div>

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.purple}`}>?</div>
          <div>
            <p>Total Returns</p>
            <h2>{returns.length}</h2>
            <span className={styles.neutral}>This month</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.orange}`}>!</div>
          <div>
            <p>Pending Requests</p>
            <h2>{pending}</h2>
            <span className={styles.warning}>Needs attention</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.green}`}>?</div>
          <div>
            <p>Approved Returns</p>
            <h2>{approved}</h2>
            <span className={styles.success}>Processing</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.blue}`}>?</div>
          <div>
            <p>Refunded</p>
            <h2>{refunded}</h2>
            <span className={styles.info}>Completed</span>
          </div>
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableTop}>
          <div>
            <h2>Return Requests</h2>
            <p>Review and manage customer return requests.</p>
          </div>

          <div className={styles.controls}>
            <div className={styles.search}>
              <span>?</span>
              <input type="text" placeholder="Search returns..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>

            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={styles.filter}>
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Picked Up">Picked Up</option>
              <option value="Refunded">Refunded</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {returns.length === 0 ? (
          <div className={styles.empty}>No return requests yet.</div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReturns.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.orderId}</td>
                      <td>{item.customer}</td>
                      <td>{item.product}</td>
                      <td>{item.amount}</td>
                      <td>
                        <span className={`${styles.status} ${styles[item.status.toLowerCase().replace(/\s+/g, '')]}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button className={styles.viewBtn} onClick={() => setSelectedReturn(item)}>
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedReturn && (
              <div className={styles.modal}>
                <h3>{selectedReturn.id}</h3>
                <p>
                  {selectedReturn.customer} / {selectedReturn.product}
                </p>
                <select value={selectedReturn.status} onChange={(event) => updateStatus(selectedReturn.id, event.target.value as ReturnStatus)}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Picked Up">Picked Up</option>
                  <option value="Refunded">Refunded</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button onClick={() => setSelectedReturn(null)}>Close</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Returns
