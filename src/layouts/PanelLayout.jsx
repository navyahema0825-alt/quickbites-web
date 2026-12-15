import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiLogOut } from 'react-icons/fi'
import { logout } from '../app/authSlice'
import { LangSwitch, useT } from '../app/i18n'

// Shared shell for the admin (sidebar) and rider (top tabs) panels
export default function PanelLayout({ title, links }) {
  const { user } = useSelector((s) => s.auth)
  const { t } = useT()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const onLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }
  const cls = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-100'}`

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-gray-200 bg-white md:w-56 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-3 md:block">
          <div>
            <p className="text-lg font-bold text-brand-600">🍔 Quickbites</p>
            <p className="text-xs text-gray-500">{title} · {user?.name}</p>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 md:mt-4"><FiLogOut /> {t('nav.logout')}</button>
          <LangSwitch className="md:mt-3" />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={cls}>{t(l.k)}</NavLink>)}
        </nav>
      </aside>
      <main className="flex-1 overflow-x-hidden p-4 md:p-6"><Outlet /></main>
    </div>
  )
}
