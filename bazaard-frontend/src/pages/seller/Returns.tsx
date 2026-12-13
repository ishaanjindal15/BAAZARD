import { useEffect, useMemo, useState } from 'react'
import styles from './Returns.module.css'
import { authRequest } from '../../services/auth'

type ReturnStatus = 'Pending' | 'Approved' | 'Rejected' | 'Picked Up' | 'Refunded'

interface ReturnRequest {
  return_id: number
  order_number: string
  customer_name: string
  product_name: string
  reason: string
  refund_amount: number | string
  status: ReturnStatus
}

export default function Returns() {
  const [returns, setReturns] = useState<ReturnRequest[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<ReturnRequest | null>(null)
  const [error, setError] = useState('')

  async function loadReturns() {
    try {
      setError('')
      const data = await authRequest<{ returns: ReturnRequest[] }>('/api/returns')
      setReturns(data.returns)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load returns.')
    }
  }
  useEffect(() => {
    let active = true

    authRequest<{ returns: ReturnRequest[] }>('/api/returns')
      .then((data) => {
        if (active) setReturns(data.returns)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load returns.')
      })

    return () => {
      active = false
    }
  }, [])

  async function updateStatus(status: ReturnStatus) {
    if (!selected) return
    try {
      await authRequest(`/api/returns/${selected.return_id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      setSelected(null)
      await loadReturns()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update return.')
    }
  }

  const filtered = useMemo(() => returns.filter((item) =>
    (filter === 'All' || item.status === filter) &&
    `${item.return_id} ${item.order_number} ${item.customer_name} ${item.product_name}`.toLowerCase().includes(search.toLowerCase())
  ), [returns, filter, search])

  return (
    <div className={styles.page}>
      <div className={styles.header}><div><h1>Returns</h1><p>Manage customer return and refund requests.</p></div></div>
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      <div className={styles.stats}>
        <div className={styles.statCard}><p>Total Returns</p><h2>{returns.length}</h2></div>
        <div className={styles.statCard}><p>Pending</p><h2>{returns.filter((r) => r.status === 'Pending').length}</h2></div>
        <div className={styles.statCard}><p>Approved</p><h2>{returns.filter((r) => r.status === 'Approved').length}</h2></div>
        <div className={styles.statCard}><p>Refunded</p><h2>{returns.filter((r) => r.status === 'Refunded').length}</h2></div>
      </div>
      <div className={styles.tableCard}>
        <div className={styles.tableTop}><h2>Return Requests</h2><div className={styles.controls}>
          <input type="text" placeholder="Search returns..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Picked Up</option><option>Refunded</option></select>
        </div></div>
        <div className={styles.tableWrapper}>
          <table><thead><tr><th>Return ID</th><th>Order</th><th>Customer</th><th>Product</th><th>Reason</th><th>Refund</th><th>Status</th><th></th></tr></thead>
            <tbody>{filtered.map((item) => (
              <tr key={item.return_id}>
                <td><strong>#{item.return_id}</strong></td><td>{item.order_number}</td><td>{item.customer_name}</td><td>{item.product_name}</td>
                <td>{item.reason}</td><td>₹{Number(item.refund_amount).toLocaleString('en-IN')}</td><td>{item.status}</td>
                <td><button className={styles.viewBtn} onClick={() => setSelected(item)}>View</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className={styles.empty}>No return requests found.</div>}
        </div>
      </div>
      {selected && <div className={styles.overlay} onClick={() => setSelected(null)}><div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}><h2>Return Details</h2><button onClick={() => setSelected(null)}>×</button></div>
        <p><strong>Order:</strong> {selected.order_number}</p><p><strong>Customer:</strong> {selected.customer_name}</p>
        <p><strong>Product:</strong> {selected.product_name}</p><p><strong>Reason:</strong> {selected.reason}</p>
        <p><strong>Refund:</strong> ₹{Number(selected.refund_amount).toLocaleString('en-IN')}</p>
        <div className={styles.modalActions}>
          {selected.status === 'Pending' && <><button className={styles.rejectBtn} onClick={() => updateStatus('Rejected')}>Reject</button><button className={styles.approveBtn} onClick={() => updateStatus('Approved')}>Approve</button></>}
          {selected.status === 'Approved' && <button className={styles.approveBtn} onClick={() => updateStatus('Picked Up')}>Mark as Picked Up</button>}
          {selected.status === 'Picked Up' && <button className={styles.approveBtn} onClick={() => updateStatus('Refunded')}>Process Refund</button>}
        </div>
      </div></div>}
    </div>
  )
}
