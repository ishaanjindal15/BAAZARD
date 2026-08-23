import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/seller/Dashboard'
import Products from './pages/seller/Products'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/seller/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route
          path="/seller/products"
          element={
            <Layout>
              <Products />
            </Layout>
          }
        />
        <Route path="/" element={<Navigate to="/seller/dashboard" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App