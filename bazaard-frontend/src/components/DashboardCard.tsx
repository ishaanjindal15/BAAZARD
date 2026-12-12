import styles from './DashboardCard.module.css'
type DashboardCardProps = {
  title :string
  value : string
  change?: string
}
function DashboardCard({title,value,change}: DashboardCardProps){
  return(
    <div className={styles.card}>
      <p className={styles.title}>{title}</p>
      <h2 className={styles.value}>{value}</h2>
      {change && <p className={styles.change}>▲ {change} vs last week</p>}
    </div>
  )
}

export default DashboardCard