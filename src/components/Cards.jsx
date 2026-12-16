import { Link } from 'react-router-dom'
import { FoodImg, VegDot } from './ui'
import { money } from '../app/utils'
import useCart from '../hooks/useCart'
import { useT } from '../app/i18n'

export const RestaurantCard = ({ r }) => {
  const { t, tr } = useT()
  return (
  <Link to={`/restaurants/${r._id}`} className="card block overflow-hidden transition hover:shadow-md">
    <FoodImg src={r.image} alt={tr(r)} className="h-40 w-full" />
    <div className="p-4">
      <h3 className="font-semibold">{tr(r)}</h3>
      <p className="truncate text-sm text-gray-500">{(tr(r, 'cuisine') || []).join(', ') || tr(r, 'description')}</p>
      <p className="mt-2 text-xs text-gray-500">📍 {tr(r, 'address')} · {t('card.delivery')} {money(r.deliveryFee)}</p>
    </div>
  </Link>
  )
}

export function FoodCard({ item, showRestaurant }) {
  const { t, tr } = useT()
  const { qtyOf, add, change } = useCart()
  const qty = qtyOf(item._id)
  return (
    <div className={`card flex gap-3 p-3 ${!item.isAvailable ? 'opacity-60' : ''}`}>
      <FoodImg src={item.image} alt={tr(item)} className="h-24 w-24 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2">
          <VegDot veg={item.isVeg} />
          <h4 className="truncate font-medium">{tr(item)}</h4>
        </div>
        {showRestaurant && item.restaurant?.name && <p className="text-xs text-gray-500">{tr(item.restaurant)}</p>}
        {item.description && <p className="line-clamp-2 text-xs text-gray-500">{tr(item, 'description')}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold">{money(item.price)}</span>
          {!item.isAvailable ? (
            <span className="text-xs text-red-500">{t('card.unavailable')}</span>
          ) : qty ? (
            <div className="flex items-center overflow-hidden rounded-lg border border-brand-500 text-brand-600">
              <button className="px-3 py-1 hover:bg-brand-50" onClick={() => change(item._id, qty - 1)}>−</button>
              <span className="px-2 text-sm font-medium">{qty}</span>
              <button className="px-3 py-1 hover:bg-brand-50" onClick={() => change(item._id, qty + 1)}>+</button>
            </div>
          ) : (
            <button className="btn-primary px-4 py-1" onClick={() => add(item._id)}>{t('card.add')}</button>
          )}
        </div>
      </div>
    </div>
  )
}
