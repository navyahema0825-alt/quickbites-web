import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiShoppingCart, FiLogOut, FiSearch } from 'react-icons/fi'
import { logout } from '../app/authSlice'
import { fetchCart, resetCart } from '../app/cartSlice'
import { homeFor } from '../app/utils'
import { LangSwitch, useT } from '../app/i18n'

export default function UserLayout() {
  const { t } = useT()
  const { user } = useSelector((s) => s.auth)
  const cart = useSelector((s) => s.cart.cart)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const count = cart.items.reduce((n, l) => n + l.qty, 0)

  useEffect(() => {
    if (user?.role === 'user') dispatch(fetchCart())
  }, [user, dispatch])

  const onSearch = (e) => {
    e.preventDefault()
    navigate(`/restaurants?q=${encodeURIComponent(q.trim())}`)
  }
  const onLogout = async () => {
    await dispatch(logout())
    dispatch(resetCart())
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-[900] border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Link to="/" className="text-xl font-bold text-brand-600">🍔 Quickbites</Link>
          <form onSubmit={onSearch} className="relative hidden flex-1 sm:block">
            <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
            <input className="input pl-9" placeholder={t('nav.searchPh')} value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <nav className="ml-auto flex items-center gap-3 text-sm sm:gap-4">
            <LangSwitch />
            <NavLink to="/restaurants" className="hidden hover:text-brand-600 sm:block">{t('nav.restaurants')}</NavLink>
            {user?.role === 'user' && (
              <>
                <NavLink to="/orders" className="hover:text-brand-600">{t('nav.orders')}</NavLink>
                <Link to="/cart" className="relative text-xl hover:text-brand-600">
                  <FiShoppingCart />
                  {count > 0 && (
                    <span className="absolute -right-2 -top-2 rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">{count}</span>
                  )}
                </Link>
              </>
            )}
            {user && user.role !== 'user' && <Link to={homeFor(user.role)} className="btn-primary py-1">{t('nav.openPanel')}</Link>}
            {user ? (
              <button onClick={onLogout} title={t('nav.logout')} className="flex items-center gap-1 text-gray-600 hover:text-red-500">
                <span className="hidden sm:inline">{user.name.split(' ')[0]}</span><FiLogOut />
              </button>
            ) : (
              <>
                <Link to="/login" className="hover:text-brand-600">{t('nav.login')}</Link>
                <Link to="/register" className="btn-primary py-1">{t('nav.signup')}</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6"><Outlet /></main>
      <footer className="border-t border-gray-200 bg-white py-4 text-center text-xs text-gray-500">{t('footer')}</footer>
    </div>
  )
}
