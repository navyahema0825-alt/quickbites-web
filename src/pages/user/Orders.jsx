import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../app/api'
import { getSocket } from '../../app/socket'
import { TrackMap } from '../../components/Maps'
import { Empty, Pagination, Spinner, StatusBadge } from '../../components/ui'
import { STATUS, STATUS_FLOW, fmtDate, money } from '../../app/utils'
import { useT } from '../../app/i18n'

export function Orders() {
  const { t, tr } = useT()
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  useEffect(() => {
    api.get('/orders/my', { params: { page } }).then((r) => setData(r.data.data))
  }, [page])
  if (!data) return <Spinner />
  if (!data.orders.length)
    return <Empty icon="🧾" title={t('ord.none')}><Link to="/restaurants" className="text-brand-600">{t('ord.orderSomething')}</Link></Empty>
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">{t('ord.my')}</h1>
      <div className="space-y-3">
        {data.orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="card flex items-center justify-between gap-3 p-4 hover:shadow-md">
            <div className="min-w-0">
              <p className="font-medium">{tr(o.restaurant)}</p>
              <p className="truncate text-sm text-gray-500">{o.items.map((i) => `${i.qty}× ${tr(i)}`).join(', ')}</p>
              <p className="text-xs text-gray-400">{fmtDate(o.createdAt)}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{money(o.pricing.total)}</p>
              <StatusBadge status={o.status} />
            </div>
          </Link>
        ))}
      </div>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </div>
  )
}

export function OrderDetail() {
  const { t, tr } = useT()
  const { id } = useParams()
  const [params] = useSearchParams()
  const [order, setOrder] = useState(null)
  const [rider, setRider] = useState(null)
  const [error, setError] = useState(false)

  const load = useCallback(
    () => api.get(`/orders/${id}`).then((r) => {
      setOrder(r.data.data.order)
      if (r.data.data.order.riderLocation?.lat) setRider(r.data.data.order.riderLocation)
    }).catch(() => setError(true)),
    [id],
  )
  useEffect(() => { load() }, [load])

  // Live updates: join this order's room and listen for status, rider and location events
  useEffect(() => {
    const socket = getSocket()
    const join = () => socket.emit('order:join', id)
    const onStatus = (e) => e.orderId === id && setOrder((o) => o && { ...o, status: e.status, statusHistory: [...o.statusHistory, { status: e.status, at: e.at }] })
    const onLoc = (e) => e.orderId === id && setRider({ lat: e.lat, lng: e.lng })
    // Only merge the rider details, so a slow refetch can never overwrite a newer status
    const onAccepted = (e) =>
      e.orderId === id &&
      api.get(`/orders/${id}`).then((r) => setOrder((o) => o && { ...o, deliveryBoy: r.data.data.order.deliveryBoy }))
    socket.on('connect', join)
    socket.on('order:status', onStatus)
    socket.on('order:location', onLoc)
    socket.on('order:accepted', onAccepted)
    if (socket.connected) join()
    return () => {
      socket.off('connect', join)
      socket.off('order:status', onStatus)
      socket.off('order:location', onLoc)
      socket.off('order:accepted', onAccepted)
    }
  }, [id, load])

  if (error) return <Empty icon="😕" title={t('ord.notFound')}><Link to="/orders" className="text-brand-600">{t('ord.my')}</Link></Empty>
  if (!order) return <Spinner />

  const idx = STATUS_FLOW.indexOf(order.status)
  const live = ['ready', 'out_for_delivery'].includes(order.status)
  return (
    <div className="space-y-6">
      {params.get('placed') && (
        <div className="rounded-xl bg-green-50 p-4 text-green-700">✅ {t('ord.paid')}</div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">{tr(order.restaurant)}</h1>
          <p className="text-sm text-gray-500">{t('ord.order')} #{order._id.slice(-6).toUpperCase()} · {fmtDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="card p-4">
        <ol className="flex items-start">
          {STATUS_FLOW.map((s, i) => (
            <li key={s} className="flex-1 text-center">
              <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= idx ? 'bg-brand-500 text-white' : 'bg-gray-200 text-gray-500'}`}>{i < idx ? '✓' : i + 1}</div>
              <p className={`mt-1 text-[11px] sm:text-xs ${i <= idx ? 'font-medium text-gray-800' : 'text-gray-400'}`}>{t(`status.${s}`)}</p>
            </li>
          ))}
        </ol>
      </div>

      {order.deliveryBoy && (
        <div className="card flex items-center gap-3 p-4">
          <span className="text-3xl">🛵</span>
          <div>
            <p className="font-medium">{t('ord.partner', { name: order.deliveryBoy.name })}</p>
            {order.deliveryBoy.phone && <p className="text-sm text-gray-500">📞 {order.deliveryBoy.phone}</p>}
          </div>
        </div>
      )}

      {order.status !== 'delivered' && order.restaurant?.location?.lat && (
        <div>
          <h2 className="mb-2 font-semibold">{live ? t('ord.live') : t('ord.map')}</h2>
          <TrackMap restaurant={order.restaurant.location} destination={order.address} rider={rider} />
          {live && !rider && <p className="mt-2 text-sm text-gray-500">{t('ord.waiting')}</p>}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <h2 className="mb-2 font-semibold">{t('ord.items')}</h2>
          <ul className="space-y-1 text-sm">
            {order.items.map((i) => <li key={i.item} className="flex justify-between"><span>{i.qty} × {tr(i)}</span><span>{money(i.price * i.qty)}</span></li>)}
          </ul>
          <div className="mt-3 space-y-1 border-t pt-2 text-sm">
            <div className="flex justify-between"><span>{t('cart.subtotal')}</span><span>{money(order.pricing.subtotal)}</span></div>
            <div className="flex justify-between"><span>{t('cart.fee')}</span><span>{money(order.pricing.deliveryFee)}</span></div>
            <div className="flex justify-between font-semibold"><span>{t('ord.totalPaid')}</span><span>{money(order.pricing.total)}</span></div>
          </div>
        </div>
        <div className="card p-4 text-sm">
          <h2 className="mb-2 font-semibold">{t('ord.deliveringTo')}</h2>
          <p>{order.address.text}</p>
          <h2 className="mb-2 mt-4 font-semibold">{t('ord.timeline')}</h2>
          <ul className="space-y-1 text-gray-600">
            {order.statusHistory.map((h, i) => <li key={i}>{t(`status.${h.status}`)} <span className="text-gray-400">· {fmtDate(h.at)}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}
