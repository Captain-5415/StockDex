
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/dashboard/Dashboard'

import Users from './pages/users/Users'

import ProtectedRoute from './routes/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'

import Profile from './pages/profile/Profile'

import Products from './pages/products/Products'
import Categories from './pages/categories/Categories'
import StockMovements from './pages/stockMovements/StockMovements'
import Inventory from './pages/inventory/Inventory'
import Vendors from './pages/vendors/Vendors'
import Procurement from './pages/procurement/Procurement'
import SalesOrders from './pages/salesOrders/SalesOrders'
import Dispatches from './pages/dispatch/Dispatches'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            <Route path="/profile" element={<Profile />} />

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/stock-movements" element={<StockMovements />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/procurement" element={<Procurement />} />
            <Route path="/sales-orders" element={<SalesOrders />} />
            <Route path="/dispatch" element={<Dispatches />} />

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/users" element={<Users />} />
            </Route>
          </Route>
        </Route>

        {/* Default routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
