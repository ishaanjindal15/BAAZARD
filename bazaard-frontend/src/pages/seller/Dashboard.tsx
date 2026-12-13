import { useEffect, useState } from 'react'
import DashboardCard from '../../components/DashboardCard'
import SalesChart from '../../components/SalesChart'
import RecentOrders from '../../components/RecentOrders'
import InventoryAlerts from '../../components/InventoryAlerts'
import TopProducts from '../../components/TopProducts'
import styles from './Dashboard.module.css'
import { authRequest } from '../../services/auth'

interface DashboardData {
  productStats: {
    totalProducts: number
    lowStock: number
  }
  orderStats: {
    totalOrders: number
    totalRevenue: number | string
  }
  salesTrend: Array<{ date: string; revenue: number; orders: number }>
  recentOrders: Array<{
    order_number: string
    created_at: string
    total_amount: number | string
    status: string
  }>
  inventoryAlerts: Array<{ name: string; quantity: number }>
  topProducts: Array<{ name: string; price: number | string; sold: number | string }>
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    authRequest<DashboardData>('/api/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard.'))
  }, [])

  if (error) return <div className={styles.page}><p style={{ color: '#dc2626' }}>{error}</p></div>
  if (!data) return <div className={styles.page}><p>Loading dashboard...</p></div>

  const recent = data.recentOrders.map((order) => ({
    id: order.order_number,
    date: new Date(order.created_at).toLocaleDateString('en-IN'),
    amount: `₹${Number(order.total_amount).toLocaleString('en-IN')}`,
    status: order.status,
  }))
  const alerts = data.inventoryAlerts.map((product) => ({
    product: product.name,
    stock: product.quantity,
    status: product.quantity === 0 ? 'Out of Stock' : 'Low Stock',
  }))
  const top = data.topProducts.map((product) => ({
    name: product.name,
    price: `₹${Number(product.price).toLocaleString('en-IN')}`,
    sold: `${product.sold} sold`,
    image: '',
  }))

  return (
    <div className={styles.page}>
      <div className={styles.header}><h1 className={styles.title}>BAZAARD Dashboard</h1><p className={styles.subtitle}>Live marketplace overview</p></div>
      <div className={styles.statRow}>
        <DashboardCard title="Total Revenue" value={`₹${Number(data.orderStats.totalRevenue || 0).toLocaleString('en-IN')}`} />
        <DashboardCard title="Orders" value={String(data.orderStats.totalOrders || 0)} />
        <DashboardCard title="Products" value={String(data.productStats.totalProducts || 0)} />
        <DashboardCard title="Low Stock" value={String(data.productStats.lowStock || 0)} />
      </div>
      <div className={styles.contentGrid}><div className={styles.chartSection}><SalesChart data={data.salesTrend} /></div><div className={styles.sideColumn}><InventoryAlerts data={alerts} /></div></div>
      <div className={styles.bottomGrid}><RecentOrders data={recent} /><TopProducts data={top} /></div>
    </div>
  )
}
