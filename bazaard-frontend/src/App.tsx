import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./context/useAuth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/seller/Dashboard";
import Products from "./pages/seller/Products";
import Analytics from "./pages/seller/Analytics";
import Returns from "./pages/seller/Returns";
import Payments from "./pages/seller/Payments";
import Invertory from "./pages/seller/Inventory";
import Orders from "./pages/seller/Orders";
import Marketing from "./pages/seller/Marketing";

function ProtectedRoutes() {
  const { seller, loading, error } = useAuth();
  const location = useLocation();

  if (loading) return <p>Checking sign-in…</p>;
  if (error) return <p role="alert">Unable to check sign-in status: {error}</p>;
  if (!seller) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (seller.role !== "seller" && seller.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/seller/dashboard" element={<Layout><Dashboard /></Layout>} />
            <Route path="/seller/products" element={<Layout><Products /></Layout>} />
            <Route path="/seller/payments" element={<Layout><Payments /></Layout>} />
            <Route path="/seller/inventory" element={<Layout><Invertory /></Layout>} />
            <Route path="/seller/orders" element={<Layout><Orders /></Layout>} />
            <Route path="/seller/analytics" element={<Layout><Analytics /></Layout>} />
            <Route path="/seller/returns" element={<Layout><Returns /></Layout>} />
            <Route path="/seller/marketing" element={<Layout><Marketing /></Layout>} />
          </Route>
          <Route path="/" element={<Navigate to="/seller/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
