import { STATUS } from '../app/utils'
import { useT } from '../app/i18n'

export const Spinner = ({ className = '' }) => (
  <div className={`flex justify-center py-10 ${className}`}>
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
  </div>
)

export const Empty = ({ icon = '🍽️', title, children }) => (
  <div className="py-16 text-center text-gray-500">
    <div className="mb-2 text-5xl">{icon}</div>
    <p className="font-medium text-gray-700">{title}</p>
    {children}
  </div>
)

export const StatusBadge = ({ status }) => {
  const { t } = useT()
  const s = STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-700' }
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${s.color}`}>{STATUS[status] ? t(`status.${status}`) : s.label}</span>
}

export const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-black/40 p-4" onMouseDown={onClose}>
      <div
        className={`card my-8 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} p-5`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-2xl leading-none text-gray-400 hover:text-gray-700">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const Pagination = ({ page, pages, onChange }) =>
  pages > 1 ? (
    <div className="mt-6 flex items-center justify-center gap-3 text-sm">
      <button className="btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      <span>Page {page} of {pages}</span>
      <button className="btn-outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  ) : null

export const VegDot = ({ veg }) => (
  <span className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${veg ? 'border-green-600' : 'border-red-600'}`}>
    <span className={`h-2 w-2 rounded-full ${veg ? 'bg-green-600' : 'bg-red-600'}`} />
  </span>
)

export const FoodImg = ({ src, alt, className = '' }) =>
  src ? (
    <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-brand-50 text-4xl ${className}`}>🍲</div>
  )
