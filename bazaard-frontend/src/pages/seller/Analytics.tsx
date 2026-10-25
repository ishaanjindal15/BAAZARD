import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import request from '../../services/api'
import styles from './Analytics.module.css'

type DashboardMetric = {
  title: string
  value: string
  change: string
}

type DashboardResponse = {
  stats: {
    totalSales: DashboardMetric
    orders: DashboardMetric
    products: DashboardMetric
    visitors: DashboardMetric
  }
  salesChart: Array<{ date: string; sales: number }>
  topProducts: Array<{ name: string; price: string; sold: string; image: string }>
  inventoryAlerts: Array<{ product: string; stock: number; status: string }>
}

const defaultDashboard: DashboardResponse = {
  stats: {
    totalSales: { title: 'Total Revenue', value: '?0', change: '0%' },
    orders: { title: 'Total Orders', value: '0', change: '0%' },
    products: { title: 'Products', value: '0', change: '0%' },
    visitors: { title: 'Alerts', value: '0', change: '0%' },
  },
  salesChart: [],
  topProducts: [],
  inventoryAlerts: [],
}

function Analytics() {
  const [dashboardData, setDashboardData] = useState<DashboardResponse>(defaultDashboard)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await request<DashboardResponse>('/seller/dashboard')
        setDashboardData({ ...defaultDashboard, ...data })
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load analytics data')
      } finally {
        setLoading(false)
      }
    }

    void loadData()
  }, [])

  const categoryData =
    dashboardData.inventoryAlerts.length > 0
      ? dashboardData.inventoryAlerts.slice(0, 5).map((alert, index) => ({
          name: alert.product,
          value: Math.max(5, Math.round((alert.stock / Math.max(1, alert.stock + 10)) * 100)),
          color: ['#6d5ef0', '#3b82f6', '#22c55e', '#f59e0b', '#94a3b8'][index % 5],
        }))
      : [{ name: 'No data', value: 100, color: '#cbd5e1' }]

  if (loading) {
    return (
      <div className={styles.page}>
        <h2>Loading analytics...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h2>Analytics unavailable</h2>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Analytics</h1>
          <p>Track your store performance and understand your customers.</p>
        </div>

        <div className={styles.actions}>
          <select className={styles.filter} defaultValue="This Week">
            <option>This Week</option>
            <option>This Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
          </select>

          <button className={styles.exportBtn}>? Export Report</button>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.card}>
          <span className={styles.cardTitle}>{dashboardData.stats.totalSales.title}</span>
          <h2>{dashboardData.stats.totalSales.value}</h2>
          <span className={styles.positive}>{dashboardData.stats.totalSales.change}</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>{dashboardData.stats.orders.title}</span>
          <h2>{dashboardData.stats.orders.value}</h2>
          <span className={styles.positive}>{dashboardData.stats.orders.change}</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>{dashboardData.stats.products.title}</span>
          <h2>{dashboardData.stats.products.value}</h2>
          <span className={styles.positive}>{dashboardData.stats.products.change}</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>{dashboardData.stats.visitors.title}</span>
          <h2>{dashboardData.stats.visitors.value}</h2>
          <span className={styles.positive}>{dashboardData.stats.visitors.change}</span>
          <span className={styles.muted}>vs last week</span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Revenue Overview</h2>
            <p>Compare your revenue over the last seven days.</p>
          </div>
        </div>

        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dashboardData.salesChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(value) => `?${value / 1000}k`} />
              <Tooltip formatter={(value) => `?${Number(value).toLocaleString('en-IN')}`} />
              <Legend />
              <Line type="monotone" dataKey="sales" name="Revenue" stroke="#6d5ef0" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.twoColumns}>
        <div className={styles.chartCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Alert Share</h2>
              <p>Current low-stock inventory alerts.</p>
            </div>
          </div>

          <div className={styles.pieContainer}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={55} paddingAngle={3}>
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={
                        entry.color || ['#6d5ef0', '#3b82f6', '#22c55e', '#f59e0b', '#94a3b8'][index % 5]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.categoryList}>
            {categoryData.map((category) => (
              <div className={styles.categoryItem} key={category.name}>
                <span>{category.name}</span>
                <strong>{category.value}%</strong>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Top Products</h2>
              <p>Best-performing SKUs by sales count.</p>
            </div>
          </div>

          <div className={styles.topProductsList}>
            {dashboardData.topProducts.length === 0 ? (
              <p>No top products available yet.</p>
            ) : (
              dashboardData.topProducts.map((product) => (
                <div className={styles.productRow} key={product.name}>
                  <div className={styles.productThumb}>
                    {product.image && typeof product.image === 'string' && product.image.startsWith('http')
                      ? '??'
                      : product.image || '??'}
                  </div>
                  <div className={styles.productInfo}>
                    <strong>{product.name}</strong>
                    <span>{product.sold}</span>
                  </div>
                  <strong>{product.price}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
