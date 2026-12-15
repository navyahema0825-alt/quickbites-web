import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Spinner } from './ui'
import { homeFor } from '../app/utils'

// Guards a group of routes by login state and role
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useSelector((s) => s.auth)
  const location = useLocation()
  if (loading) return <Spinner className="min-h-screen items-center" />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}
