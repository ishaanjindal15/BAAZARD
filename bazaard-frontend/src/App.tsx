import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/seller/Dashboard';
import Products from './pages/seller/Products';
import Analytics from './pages/seller/Analytics';
import Returns from './pages/seller/Returns';
import Payments from './pages/seller/Payments';
import Invertory from './pages/seller/Inventory';
import Orders from './pages/seller/Orders';
import Landing from './pages/Landing';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Your Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* Seller Routes */}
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
        <Route
          path="/seller/payments"
          element={
            <Layout>
              <Payments />
            </Layout>
          }
        />
        <Route
          path="/seller/inventory"
          element={
            <Layout>
              <Invertory />
            </Layout>
          }
        />
        <Route
          path="/seller/orders"
          element={
            <Layout>
              <Orders />
            </Layout>
          }
        />
        <Route
          path="/seller/analytics"
          element={
            <Layout>
              <Analytics />
            </Layout>
          }
        />
        <Route
          path="/seller/returns"
          element={
            <Layout>
              <Returns />
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;