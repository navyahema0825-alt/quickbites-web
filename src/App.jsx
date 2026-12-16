import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useT } from './app/i18n'
import { fetchMe } from './app/authSlice'
import ProtectedRoute from './components/ProtectedRoute'
import UserLayout from './layouts/UserLayout'
import PanelLayout from './layouts/PanelLayout'
import { ForgotPassword, Login, Register } from './pages/auth/Auth'
import { Home, RestaurantDetail, Restaurants } from './pages/user/Browse'
import Cart from './pages/user/Cart'
import Checkout from './pages/user/Checkout'
import { OrderDetail, Orders } from './pages/user/Orders'
import { AdminItems, AdminOrders, AdminRestaurants, AdminUsers } from './pages/admin/Admin'
import { RiderActive, RiderAvailable, RiderHistory } from './pages/rider/Rider'

const adminLinks = [
  { to: '/admin/orders', k: 'admin.orders' },
  { to: '/admin/restaurants', k: 'admin.restaurants' },
  { to: '/admin/items', k: 'admin.items' },
  { to: '/admin/users', k: 'admin.users' },
]
const riderLinks = [
  { to: '/rider', k: 'rider.tabAvailable', end: true },
  { to: '/rider/active', k: 'rider.tabActive' },
  { to: '/rider/history', k: 'rider.tabHistory' },
]

const NotFound = () => {
  const { t } = useT()
  return <div className="py-24 text-center"><p className="text-5xl">🤷</p><p className="mt-2 text-lg font-semibold">{t('nf.title')}</p><a href="/" className="text-brand-600">{t('nf.home')}</a></div>
}

export default function App() {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchMe()) }, [dispatch])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/restaurants/:id" element={<RestaurantDetail />} />
        <Route element={<ProtectedRoute roles={['user']} />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<PanelLayout title="Admin" links={adminLinks} />}>
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="items" element={<AdminItems />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['delivery']} />}>
        <Route path="/rider" element={<PanelLayout title="Delivery" links={riderLinks} />}>
          <Route index element={<RiderAvailable />} />
          <Route path="active" element={<RiderActive />} />
          <Route path="history" element={<RiderHistory />} />
        </Route>
      </Route>
    </Routes>
  )
}
