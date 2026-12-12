import {
  LineChart,
  Line,
  BarChart,
  Bar,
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

import styles from './Analytics.module.css'

const revenueData = [
  { day: 'Mon', revenue: 18000, profit: 7200 },
  { day: 'Tue', revenue: 24000, profit: 9600 },
  { day: 'Wed', revenue: 21000, profit: 8400 },
  { day: 'Thu', revenue: 32000, profit: 12800 },
  { day: 'Fri', revenue: 45000, profit: 18000 },
  { day: 'Sat', revenue: 52000, profit: 20800 },
  { day: 'Sun', revenue: 39000, profit: 15600 },
]

const categoryData = [
  { name: 'Electronics', value: 42 },
  { name: 'Fashion', value: 25 },
  { name: 'Home', value: 18 },
  { name: 'Beauty', value: 10 },
  { name: 'Others', value: 5 },
]

const orderData = [
  { day: 'Mon', orders: 32 },
  { day: 'Tue', orders: 48 },
  { day: 'Wed', orders: 41 },
  { day: 'Thu', orders: 62 },
  { day: 'Fri', orders: 85 },
  { day: 'Sat', orders: 96 },
  { day: 'Sun', orders: 74 },
]

const topProducts = [
  {
    name: 'Wireless Earbuds',
    category: 'Electronics',
    sales: 342,
    revenue: '₹13,64,658',
    growth: '+24.5%',
  },
  {
    name: 'Smart Watch',
    category: 'Electronics',
    sales: 286,
    revenue: '₹7,14,214',
    growth: '+18.2%',
  },
  {
    name: 'Sneakers',
    category: 'Fashion',
    sales: 214,
    revenue: '₹6,39,786',
    growth: '+15.7%',
  },
  {
    name: 'Backpack',
    category: 'Fashion',
    sales: 187,
    revenue: '₹2,42,913',
    growth: '+9.4%',
  },
]

function Analytics() {
  return (
    <div className={styles.page}>

      {/* HEADER */}
      <div className={styles.header}>
        <div>
          <h1>Analytics</h1>
          <p>
            Track your store performance and understand your customers.
          </p>
        </div>

        <div className={styles.actions}>
          <select className={styles.filter}>
            <option>This Week</option>
            <option>This Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
          </select>

          <button className={styles.exportBtn}>
            ↓ Export Report
          </button>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className={styles.stats}>

        <div className={styles.card}>
          <span className={styles.cardTitle}>Total Revenue</span>
          <h2>₹2,31,000</h2>
          <span className={styles.positive}>↑ 18.2%</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>Net Profit</span>
          <h2>₹92,400</h2>
          <span className={styles.positive}>↑ 14.6%</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>Total Orders</span>
          <h2>438</h2>
          <span className={styles.positive}>↑ 12.8%</span>
          <span className={styles.muted}>vs last week</span>
        </div>

        <div className={styles.card}>
          <span className={styles.cardTitle}>Conversion Rate</span>
          <h2>4.82%</h2>
          <span className={styles.positive}>↑ 0.7%</span>
          <span className={styles.muted}>vs last week</span>
        </div>

      </div>

      {/* REVENUE CHART */}
      <div className={styles.chartCard}>

        <div className={styles.sectionHeader}>
          <div>
            <h2>Revenue & Profit</h2>
            <p>Compare your revenue and profit over time.</p>
          </div>
        </div>

        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="day" />

              <YAxis
                tickFormatter={(value) =>
                  `₹${value / 1000}k`
                }
              />

              <Tooltip
                formatter={(value) => `₹${value}`}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#6d5ef0"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="profit"
                name="Profit"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* SECOND ROW */}
      <div className={styles.twoColumns}>

        {/* CATEGORY */}
        <div className={styles.chartCard}>

          <div className={styles.sectionHeader}>
            <div>
              <h2>Sales by Category</h2>
              <p>Where your sales are coming from.</p>
            </div>
          </div>

          <div className={styles.pieContainer}>

            <ResponsiveContainer width="100%" height={280}>
              <PieChart>

                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={55}
                  paddingAngle={3}
                >

                  {categoryData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={
                        [
                          '#6d5ef0',
                          '#3b82f6',
                          '#22c55e',
                          '#f59e0b',
                          '#94a3b8',
                        ][index]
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
              <div
                className={styles.categoryItem}
                key={category.name}
              >
                <span>{category.name}</span>
                <strong>{category.value}%</strong>
              </div>
            ))}

          </div>

        </div>

        {/* ORDERS */}
        <div className={styles.chartCard}>

          <div className={styles.sectionHeader}>
            <div>
              <h2>Orders Overview</h2>
              <p>Number of orders received each day.</p>
            </div>
          </div>

          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="day" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="orders"
                  name="Orders"
                  fill="#6d5ef0"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

      </div>

      {/* TOP PRODUCTS */}
      <div className={styles.tableCard}>

        <div className={styles.sectionHeader}>
          <div>
            <h2>Top Performing Products</h2>
            <p>Your best-selling products this period.</p>
          </div>

          <button className={styles.viewBtn}>
            View All
          </button>
        </div>

        <div className={styles.table}>

          <div className={styles.tableHeader}>
            <span>Product</span>
            <span>Category</span>
            <span>Units Sold</span>
            <span>Revenue</span>
            <span>Growth</span>
          </div>

          {topProducts.map((product) => (
            <div
              className={styles.tableRow}
              key={product.name}
            >

              <strong>{product.name}</strong>

              <span>{product.category}</span>

              <span>{product.sales}</span>

              <span>{product.revenue}</span>

              <span className={styles.growth}>
                {product.growth}
              </span>

            </div>
          ))}

        </div>

      </div>

      {/* AI INSIGHTS */}
      <div className={styles.aiCard}>

        <div className={styles.aiIcon}>
          ✨
        </div>

        <div className={styles.aiContent}>

          <div className={styles.aiTitle}>
            <h2>AI Business Insights</h2>
            <span>NEW</span>
          </div>

          <div className={styles.insights}>

            <div>
              <strong>📈 Revenue is growing</strong>
              <p>
                Your revenue increased by 18.2% compared
                with last week.
              </p>
            </div>

            <div>
              <strong>🔥 Electronics is your strongest category</strong>
              <p>
                Electronics generated 42% of your total sales.
              </p>
            </div>

            <div>
              <strong>💡 Weekend sales opportunity</strong>
              <p>
                Saturday sales are 37% higher than your
                weekly average.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Analytics