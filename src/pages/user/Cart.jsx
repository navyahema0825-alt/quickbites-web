import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { clearCart } from '../../app/cartSlice'
import { Empty, FoodImg } from '../../components/ui'
import { money } from '../../app/utils'
import useCart from '../../hooks/useCart'
import { useT } from '../../app/i18n'

export const BillRows = ({ cart }) => {
  const { t } = useT()
  return (
  <div className="space-y-1 text-sm">
    <div className="flex justify-between"><span>{t('cart.subtotal')}</span><span>{money(cart.subtotal)}</span></div>
    <div className="flex justify-between"><span>{t('cart.fee')}</span><span>{money(cart.deliveryFee)}</span></div>
    <div className="flex justify-between border-t pt-2 text-base font-semibold"><span>{t('cart.total')}</span><span>{money(cart.total)}</span></div>
  </div>
  )
}

export default function Cart() {
  const { t, tr } = useT()
  const { cart, change } = useCart()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  if (!cart.items.length)
    return <Empty icon="🛒" title={t('cart.empty')}><Link to="/restaurants" className="mt-3 inline-block text-brand-600">{t('home.browse')}</Link></Empty>

  const hasUnavailable = cart.items.some((l) => !l.isAvailable)
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-xl font-semibold">{t('cart.title')} · {tr(cart.restaurant)}</h1>
          <button className="text-sm text-red-500" onClick={() => dispatch(clearCart())}>{t('cart.clear')}</button>
        </div>
        <div className="space-y-3">
          {cart.items.map((l) => (
            <div key={l.item} className="card flex items-center gap-3 p-3">
              <FoodImg src={l.image} alt={tr(l)} className="h-16 w-16 rounded-lg" />
              <div className="flex-1">
                <p className="font-medium">{tr(l)}</p>
                <p className="text-sm text-gray-500">{money(l.price)} {!l.isAvailable && <span className="text-red-500">· {t('card.unavailable')}</span>}</p>
              </div>
              <div className="flex items-center overflow-hidden rounded-lg border">
                <button className="px-3 py-1 hover:bg-gray-100" onClick={() => change(l.item, l.qty - 1)}>−</button>
                <span className="px-2 text-sm">{l.qty}</span>
                <button className="px-3 py-1 hover:bg-gray-100" onClick={() => change(l.item, l.qty + 1)}>+</button>
              </div>
              <p className="w-20 text-right font-medium">{money(l.lineTotal)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="card h-fit p-4">
        <h2 className="mb-3 font-semibold">{t('cart.bill')}</h2>
        <BillRows cart={cart} />
        {hasUnavailable && <p className="mt-3 text-xs text-red-500">{t('cart.removeUnavailable')}</p>}
        <button className="btn-primary mt-4 w-full" disabled={hasUnavailable} onClick={() => navigate('/checkout')}>{t('cart.checkout')}</button>
      </div>
    </div>
  )
}
