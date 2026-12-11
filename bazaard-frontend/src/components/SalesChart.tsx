import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import styles from './SalesChart.module.css'

type SalesDatum = {
  date: string
  sales: number
}

function SalesChart({ data = [] }: { data?: SalesDatum[] }) {
  return (
    <div className={styles.chartContainer}>
      <h3 className={styles.title}>Sales Overview</h3>
      <p className={styles.subtitle}>This Week</p>

      {data.length === 0 ? (
        <p>No sales data available yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6d5ef0" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6d5ef0" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

            <XAxis
              dataKey="date"
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />

            <YAxis
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => `₹${value / 1000}k`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '8px',
              }}
              formatter={(value) =>
                `₹${Number(value).toLocaleString('en-IN')}`
              }
              labelStyle={{ color: '#1f2937' }}
            />

            <Area
              type="monotone"
              dataKey="sales"
              stroke="#6d5ef0"
              strokeWidth={2}
              fill="url(#salesGradient)"
              dot={{ fill: '#6d5ef0', r: 5 }}
              activeDot={{ r: 7 }}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default SalesChart