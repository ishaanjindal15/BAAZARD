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

type SalesPoint = { date: string; revenue: number; orders: number }
function SalesChart({ data }: { data: SalesPoint[] }) {
  return (
    <div className={styles.chartContainer}>

      {/* Chart Header */}
      <div className={styles.header}>

        <div>
          <h3 className={styles.title}>Sales Performance</h3>

          <div className={styles.revenueRow}>
            <span className={styles.revenue}>₹2,13,800</span>

            <span className={styles.growth}>
              ↑ 18.2%
            </span>
          </div>

          <p className={styles.subtitle}>
            Revenue generated this week
          </p>
        </div>

        {/* Time filter */}
        <div className={styles.filters}>
          <button className={styles.activeFilter}>7D</button>
          <button>30D</button>
          <button>3M</button>
        </div>

      </div>


      {/* Chart */}
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={320}>

          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 0,
            }}
          >

            <defs>

              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#6d5ef0"
                  stopOpacity={0.35}
                />

                <stop
                  offset="100%"
                  stopColor="#6d5ef0"
                  stopOpacity={0}
                />
              </linearGradient>

            </defs>


            <CartesianGrid
              stroke="#eeeeee"
              vertical={false}
            />


            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#999',
                fontSize: 12,
              }}
            />


            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#999',
                fontSize: 12,
              }}
              tickFormatter={(value) =>
                `₹${value / 1000}k`
              }
            />


            <Tooltip
              cursor={{
                stroke: '#dcdcdc',
                strokeWidth: 1,
              }}

              contentStyle={{
                background: '#ffffff',
                border: '1px solid #eeeeee',
                borderRadius: '12px',
                padding: '12px 14px',
                boxShadow:
                  '0 8px 25px rgba(0,0,0,0.08)',
              }}

              labelStyle={{
                color: '#666',
                marginBottom: '6px',
                fontWeight: 500,
              }}

              formatter={(value, name) => {

                if (name === 'revenue') {
                  return [
                    `₹${Number(value).toLocaleString()}`,
                    'Revenue',
                  ]
                }

                return [
                  value,
                  'Orders',
                ]
              }}
            />


            <Area
              type="monotone"
              dataKey="revenue"

              stroke="#6d5ef0"
              strokeWidth={3}

              fill="url(#revenueGradient)"

              dot={{
                fill: '#ffffff',
                stroke: '#6d5ef0',
                strokeWidth: 2,
                r: 4,
              }}

              activeDot={{
                r: 7,
                strokeWidth: 3,
              }}

              animationDuration={1000}
              animationEasing="ease-out"
            />

          </AreaChart>

        </ResponsiveContainer>
      </div>


      {/* Bottom insight */}
      <div className={styles.insight}>

        <span className={styles.insightIcon}>
          ↗
        </span>

        <div>
          <strong>Friday was your strongest day</strong>

          <p>
            Revenue increased by 18.2% compared with
            the previous period.
          </p>
        </div>

      </div>

    </div>
  )
}

export default SalesChart