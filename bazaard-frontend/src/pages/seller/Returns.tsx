import { useState } from 'react'
import styles from './Returns.module.css'

type ReturnStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Refunded'
  | 'Picked Up'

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

const returnsData: ReturnRequest[] = [
  {
    id: '#RET-1024',
    orderId: '#ORD-7845',
    customer: 'Aarav Sharma',
    product: 'Wireless Earbuds',
    reason: 'Product not working',
    amount: '₹3,999',
    date: '18 May, 2025',
    status: 'Pending',
  },
  {
    id: '#RET-1023',
    orderId: '#ORD-7842',
    customer: 'Ananya Singh',
    product: 'Sneakers',
    reason: 'Wrong size',
    amount: '₹2,999',
    date: '17 May, 2025',
    status: 'Approved',
  },
  {
    id: '#RET-1022',
    orderId: '#ORD-7838',
    customer: 'Rohan Verma',
    product: 'Smart Watch',
    reason: 'Product damaged',
    amount: '₹2,499',
    date: '16 May, 2025',
    status: 'Picked Up',
  },
  {
    id: '#RET-1021',
    orderId: '#ORD-7835',
    customer: 'Ishita Gupta',
    product: 'Backpack',
    reason: 'Changed my mind',
    amount: '₹1,299',
    date: '15 May, 2025',
    status: 'Refunded',
  },
  {
    id: '#RET-1020',
    orderId: '#ORD-7831',
    customer: 'Kabir Malhotra',
    product: 'Smart Watch',
    reason: 'Different from description',
    amount: '₹2,499',
    date: '14 May, 2025',
    status: 'Rejected',
  },
  {
    id: '#RET-1019',
    orderId: '#ORD-7828',
    customer: 'Meera Kapoor',
    product: 'Wireless Earbuds',
    reason: 'Received wrong product',
    amount: '₹3,999',
    date: '13 May, 2025',
    status: 'Approved',
  },
]

function Returns() {
  const [returns, setReturns] = useState(returnsData)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedReturn, setSelectedReturn] =
    useState<ReturnRequest | null>(null)

  const filteredReturns = returns.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.orderId.toLowerCase().includes(search.toLowerCase()) ||
      item.customer.toLowerCase().includes(search.toLowerCase()) ||
      item.product.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      item.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const updateStatus = (
    id: string,
    newStatus: ReturnStatus
  ) => {
    setReturns((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, status: newStatus }
          : item
      )
    )

    setSelectedReturn(null)
  }

  const pending = returns.filter(
    (item) => item.status === 'Pending'
  ).length

  const approved = returns.filter(
    (item) =>
      item.status === 'Approved' ||
      item.status === 'Picked Up'
  ).length

  const refunded = returns.filter(
    (item) => item.status === 'Refunded'
  ).length

  return (
    <div className={styles.page}>

      {/* HEADER */}

      <div className={styles.header}>

        <div>
          <h1>Returns</h1>
          <p>
            Manage customer return and refund requests.
          </p>
        </div>

        <button className={styles.policyBtn}>
          Return Policy
        </button>

      </div>

      {/* STATISTICS */}

      <div className={styles.stats}>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.purple}`}>
            ↩
          </div>

          <div>
            <p>Total Returns</p>
            <h2>{returns.length}</h2>
            <span className={styles.neutral}>
              This month
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.orange}`}>
            !
          </div>

          <div>
            <p>Pending Requests</p>
            <h2>{pending}</h2>
            <span className={styles.warning}>
              Needs attention
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.green}`}>
            ✓
          </div>

          <div>
            <p>Approved Returns</p>
            <h2>{approved}</h2>
            <span className={styles.success}>
              Processing
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.icon} ${styles.blue}`}>
            ₹
          </div>

          <div>
            <p>Refunded</p>
            <h2>{refunded}</h2>
            <span className={styles.info}>
              Completed
            </span>
          </div>
        </div>

      </div>

      {/* RETURN TABLE CARD */}

      <div className={styles.tableCard}>

        <div className={styles.tableTop}>

          <div>
            <h2>Return Requests</h2>
            <p>
              Review and manage customer return requests.
            </p>
          </div>

          <div className={styles.controls}>

            <div className={styles.search}>
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search returns..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className={styles.filter}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Picked Up">Picked Up</option>
              <option value="Refunded">Refunded</option>
              <option value="Rejected">Rejected</option>
            </select>

          </div>

        </div>

        {/* TABLE */}

        <div className={styles.tableWrapper}>

          <table>

            <thead>
              <tr>
                <th>Return ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Reason</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>

              {filteredReturns.map((item) => (

                <tr key={item.id}>

                  <td>
                    <strong>{item.id}</strong>
                    <small>{item.orderId}</small>
                  </td>

                  <td>
                    <div className={styles.customer}>
                      <div className={styles.avatar}>
                        {item.customer.charAt(0)}
                      </div>

                      <span>{item.customer}</span>
                    </div>
                  </td>

                  <td>{item.product}</td>

                  <td>
                    <span className={styles.reason}>
                      {item.reason}
                    </span>
                  </td>

                  <td>
                    <strong>{item.amount}</strong>
                  </td>

                  <td>{item.date}</td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        styles[
                          item.status
                            .toLowerCase()
                            .replace(' ', '')
                        ]
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className={styles.viewBtn}
                      onClick={() =>
                        setSelectedReturn(item)
                      }
                    >
                      View
                    </button>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredReturns.length === 0 && (
            <div className={styles.empty}>
              No return requests found.
            </div>
          )}

        </div>

      </div>

      {/* AI INSIGHT */}

      <div className={styles.aiCard}>

        <div className={styles.aiIcon}>
          ✨
        </div>

        <div>

          <div className={styles.aiHeading}>
            <h2>AI Return Insight</h2>
            <span>AI</span>
          </div>

          <p>
            Most of your recent returns are related to
            product quality and sizing. Consider improving
            product descriptions and adding detailed size
            information to reduce future returns.
          </p>

        </div>

      </div>

      {/* MODAL */}

      {selectedReturn && (

        <div
          className={styles.overlay}
          onClick={() => setSelectedReturn(null)}
        >

          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >

            <div className={styles.modalHeader}>

              <div>
                <h2>Return Details</h2>
                <p>{selectedReturn.id}</p>
              </div>

              <button
                className={styles.close}
                onClick={() =>
                  setSelectedReturn(null)
                }
              >
                ×
              </button>

            </div>

            <div className={styles.details}>

              <div>
                <span>Order ID</span>
                <strong>{selectedReturn.orderId}</strong>
              </div>

              <div>
                <span>Customer</span>
                <strong>{selectedReturn.customer}</strong>
              </div>

              <div>
                <span>Product</span>
                <strong>{selectedReturn.product}</strong>
              </div>

              <div>
                <span>Return Reason</span>
                <strong>{selectedReturn.reason}</strong>
              </div>

              <div>
                <span>Refund Amount</span>
                <strong>{selectedReturn.amount}</strong>
              </div>

              <div>
                <span>Requested On</span>
                <strong>{selectedReturn.date}</strong>
              </div>

            </div>

            <div className={styles.modalActions}>

              {selectedReturn.status === 'Pending' && (
                <>
                  <button
                    className={styles.rejectBtn}
                    onClick={() =>
                      updateStatus(
                        selectedReturn.id,
                        'Rejected'
                      )
                    }
                  >
                    Reject Return
                  </button>

                  <button
                    className={styles.approveBtn}
                    onClick={() =>
                      updateStatus(
                        selectedReturn.id,
                        'Approved'
                      )
                    }
                  >
                    Approve Return
                  </button>
                </>
              )}

              {selectedReturn.status === 'Approved' && (
                <button
                  className={styles.approveBtn}
                  onClick={() =>
                    updateStatus(
                      selectedReturn.id,
                      'Picked Up'
                    )
                  }
                >
                  Mark as Picked Up
                </button>
              )}

              {selectedReturn.status === 'Picked Up' && (
                <button
                  className={styles.approveBtn}
                  onClick={() =>
                    updateStatus(
                      selectedReturn.id,
                      'Refunded'
                    )
                  }
                >
                  Process Refund
                </button>
              )}

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

export default Returns