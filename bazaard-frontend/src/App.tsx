import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom"
import type { ReactNode } from "react"

import Layout from "./components/Layout"
import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Dashboard from "./pages/seller/Dashboard"
import Products from "./pages/seller/Products"
import Analytics from "./pages/seller/Analytics"
import Returns from "./pages/seller/Returns"
import Payments from "./pages/seller/Payments"
import Inventory from "./pages/seller/Inventory"
import Orders from "./pages/seller/Orders"
import Marketing from "./pages/seller/Marketing"
import { AuthProvider } from "./context/AuthProvider"
import { useAuth } from "./context/useAuth"

function Protected({ children }: { children: ReactNode }) {
  const { seller, loading } = useAuth()
  if (loading) return <p>Checking your session...</p>
  if (!seller) return <Navigate to="/login" replace />
  return <>{children}</>
}

function SellerPage({ children }: { children: ReactNode }) {
  return <Protected><Layout>{children}</Layout></Protected>
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/seller/dashboard" element={<SellerPage><Dashboard /></SellerPage>} />
          <Route path="/seller/products" element={<SellerPage><Products /></SellerPage>} />
          <Route path="/seller/inventory" element={<SellerPage><Inventory /></SellerPage>} />
          <Route path="/seller/orders" element={<SellerPage><Orders /></SellerPage>} />
          <Route path="/seller/payments" element={<SellerPage><Payments /></SellerPage>} />
          <Route path="/seller/analytics" element={<SellerPage><Analytics /></SellerPage>} />
          <Route path="/seller/returns" element={<SellerPage><Returns /></SellerPage>} />
          <Route path="/seller/marketing" element={<SellerPage><Marketing /></SellerPage>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
