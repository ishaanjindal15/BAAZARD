import type {ReactNode} from 'react'
import Sidebar from './Sidebar'
import styles from './Layout.module.css'

type LayoutProps= {
  children : ReactNode
}

function Layout({children} : LayoutProps){
  return(
    <div className= {styles.shell}>
      <Sidebar />
      <main className={styles.content}>{children}</main>
      </div>
  )
}
export default Layout