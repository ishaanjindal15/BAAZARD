import DashboardCard from '../../components/DashboardCard'
import SalesChart from '../../components/SalesChart'
import RecentOrders from '../../components/RecentOrders'
import InventoryAlerts from '../../components/InventoryAlerts'
import TopProducts from '../../components/TopProducts'
import styles from './Dashboard.module.css'

// Fake data — this is what we'll replace with real backend data later
const dashboardData = {
  stats: {
    totalSales: { title: 'Total Sales', value: '₹1,24,560', change: '18.2%' },
    orders: { title: 'Orders', value: '342', change: '12.5%' },
    products: { title: 'Products', value: '128', change: '8.1%' },
    visitors: { title: 'Visitors', value: '8,543', change: '24.6%' },
  },
  salesChart: [
    { date: 'May 12', sales: 40000 },
    { date: 'May 13', sales: 35000 },
    { date: 'May 14', sales: 45000 },
    { date: 'May 15', sales: 64820 },
    { date: 'May 16', sales: 42000 },
    { date: 'May 17', sales: 38000 },
    { date: 'May 18', sales: 55000 },
  ],
  recentOrders: [
    { id: '#ORD-7845', date: '18 May, 2025', amount: '₹2,499', status: 'Pending' },
    { id: '#ORD-7844', date: '18 May, 2025', amount: '₹3,999', status: 'Shipped' },
    { id: '#ORD-7843', date: '17 May, 2025', amount: '₹1,299', status: 'Delivered' },
    { id: '#ORD-7842', date: '17 May, 2025', amount: '₹2,999', status: 'Cancelled' },
  ],
  inventoryAlerts: [
    { product: 'Wireless Earbuds', stock: 8, status: 'Low Stock' },
    { product: 'Smart Watch', stock: 12, status: 'Low Stock' },
    { product: 'Backpack', stock: 5, status: 'Low Stock' },
    { product: 'Sneakers', stock: 15, status: 'Low Stock' },
  ],
  topProducts: [
    { name: 'Wireless Earbuds', price: '₹3,999', sold: '4 sold', image: '🎧' },
    { name: 'Smart Watch', price: '₹2,499', sold: '2 sold', image: '⌚' },
    { name: 'Backpack', price: '₹1,299', sold: '1.2k', image: '🎒' },
    { name: 'Sneakers', price: '₹2,999', sold: '1 sold', image: '👟' },
  ],
}

function Dashboard() {
  return (
    <div className={styles.page}>
      {/* Header section */}
      <div className={styles.header}>
        <h1 className={styles.title}>BAZAARD Dashboard</h1>
        <p className={styles.subtitle}>Welcome back, Zeeshan 👋</p>
      </div>

      {/* Stat cards row — the 4 cards across the top */}
      <div className={styles.statRow}>
        <DashboardCard 
          title={dashboardData.stats.totalSales.title}
          value={dashboardData.stats.totalSales.value}
          change={dashboardData.stats.totalSales.change}
        />
        <DashboardCard 
          title={dashboardData.stats.orders.title}
          value={dashboardData.stats.orders.value}
          change={dashboardData.stats.orders.change}
        />
        <DashboardCard 
          title={dashboardData.stats.products.title}
          value={dashboardData.stats.products.value}
          change={dashboardData.stats.products.change}
        />
        <DashboardCard 
          title={dashboardData.stats.visitors.title}
          value={dashboardData.stats.visitors.value}
          change={dashboardData.stats.visitors.change}
        />
      </div>

      {/* Charts and detailed data section */}
      <div className={styles.contentGrid}>
        {/* Sales chart — takes up 2/3 of the width */}
        <div className={styles.chartSection}>
          <SalesChart data={dashboardData.salesChart} />
        </div>

        {/* Right column — alerts and top products stacked */}
        <div className={styles.sideColumn}>
          <InventoryAlerts data={dashboardData.inventoryAlerts} />
        </div>
      </div>

      {/* Bottom section — recent orders and top products side by side */}
      <div className={styles.bottomGrid}>
        <RecentOrders data={dashboardData.recentOrders} />
        <TopProducts data={dashboardData.topProducts} />
      </div>
    </div>
  )
}

export default Dashboard