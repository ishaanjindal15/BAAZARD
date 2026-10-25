import { useEffect, useState } from 'react'
import DashboardCard from '../../components/DashboardCard'
import SalesChart from '../../components/SalesChart'
import RecentOrders from '../../components/RecentOrders'
import InventoryAlerts from '../../components/InventoryAlerts'
import TopProducts from '../../components/TopProducts'
import request from '../../services/api'
import styles from './Dashboard.module.css'

type DashboardMetric = {
  title: string
  value: string
  change: string
}

type DashboardResponse = {
  sellerName?: string
  stats: {
    totalSales: DashboardMetric
    orders: DashboardMetric
    products: DashboardMetric
    visitors: DashboardMetric
  }
  salesChart: Array<{ date: string; sales: number }>
  recentOrders: Array<{ id: string; date: string; amount: string; status: string }>
  inventoryAlerts: Array<{ product: string; stock: number; status: string }>
  topProducts: Array<{ name: string; price: string; sold: string; image: string }>
}

const defaultDashboard: DashboardResponse = {
  sellerName: 'Seller',
  stats: {
    totalSales: { title: 'Total Sales', value: '₹0', change: '0%' },
    orders: { title: 'Orders', value: '0', change: '0%' },
    products: { title: 'Products', value: '0', change: '0%' },
    visitors: { title: 'Inventory Alerts', value: '0', change: '0%' },
  },
  salesChart: [],
  recentOrders: [],
  inventoryAlerts: [],
  topProducts: [],
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardResponse>(defaultDashboard)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await request<DashboardResponse>('/seller/dashboard')
        setDashboardData({ ...defaultDashboard, ...data })
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    void loadDashboard()
  }, [])

  if (loading) {
    return (
      <div className={styles.page}>
        <h2>Loading dashboard...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h2>Dashboard unavailable</h2>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>BAZAARD Dashboard</h1>
        <p className={styles.subtitle}>Welcome back, {dashboardData.sellerName || 'Seller'} 👋</p>
      </div>

      <div className={styles.statRow}>
        <DashboardCard title={dashboardData.stats.totalSales.title} value={dashboardData.stats.totalSales.value} change={dashboardData.stats.totalSales.change} />
        <DashboardCard title={dashboardData.stats.orders.title} value={dashboardData.stats.orders.value} change={dashboardData.stats.orders.change} />
        <DashboardCard title={dashboardData.stats.products.title} value={dashboardData.stats.products.value} change={dashboardData.stats.products.change} />
        <DashboardCard title={dashboardData.stats.visitors.title} value={dashboardData.stats.visitors.value} change={dashboardData.stats.visitors.change} />
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.chartSection}>
          <SalesChart data={dashboardData.salesChart} />
        </div>

        <div className={styles.sideColumn}>
          <InventoryAlerts data={dashboardData.inventoryAlerts} />
        </div>
      </div>

      <div className={styles.bottomGrid}>
        <RecentOrders data={dashboardData.recentOrders} />
        <TopProducts data={dashboardData.topProducts} />
      </div>
    </div>
  )
}

export default Dashboard