import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api, errMsg } from '../../app/api'
import { getSocket } from '../../app/socket'
import { TrackMap } from '../../components/Maps'
import { Empty, Spinner, StatusBadge } from '../../components/ui'
import { fmtDate, money } from '../../app/utils'
import { useT } from '../../app/i18n'

const OrderSummary = ({ o }) => {
  const { t } = useT()
  return (
  <>
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="font-medium">#{o._id.slice(-6).toUpperCase()} · {o.restaurant?.name}</p>
        <p className="text-xs text-gray-500">🍽️ {t('rider.pickup')}: {o.restaurant?.address}</p>
        <p className="text-xs text-gray-500">🏠 {t('rider.drop')}: {o.address.text}</p>
      </div>
      <div className="text-right"><p className="font-semibold">{money(o.pricing.total)}</p><StatusBadge status={o.status} /></div>
    </div>
    <p className="mt-2 text-sm text-gray-600">{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
    {o.user && <p className="text-sm text-gray-600">👤 {o.user.name} {o.user.phone && `· 📞 ${o.user.phone}`}</p>}
  </>
  )
}

export function RiderAvailable() {
  const { t } = useT()
  const [orders, setOrders] = useState(null)
  const navigate = useNavigate()
  const load = useCallback(() => api.get('/delivery/available').then((r) => setOrders(r.data.data.orders)), [])

  useEffect(() => {
    load()
    const socket = getSocket()
    const onNew = () => { toast(t('rider.newOrder')); load() }
    socket.on('order:new-available', onNew)
    socket.on('order:accepted', load)
    return () => { socket.off('order:new-available', onNew); socket.off('order:accepted', load) }
  }, [load])

  const accept = async (o) => {
    try {
      await api.post(`/delivery/orders/${o._id}/accept`)
      toast.success(t('rider.accepted'))
      navigate('/rider/active')
    } catch (e) {
      toast.error(errMsg(e))
      load()
    }
  }

  if (!orders) return <Spinner />
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">{t('rider.available')}</h1>
      {!orders.length ? <Empty icon="🛵" title={t('rider.none')}><p className="text-sm">{t('rider.live')}</p></Empty> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="card p-4">
              <OrderSummary o={o} />
              <button className="btn-primary mt-3 w-full" onClick={() => accept(o)}>{t('rider.accept')}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function RiderActive() {
  const { t } = useT()
  const [orders, setOrders] = useState(null)
  const [pos, setPos] = useState(null)
  const [simulate, setSimulate] = useState(false)
  const ordersRef = useRef([])
  const load = useCallback(() => api.get('/delivery/orders/active').then((r) => { setOrders(r.data.data.orders); ordersRef.current = r.data.data.orders }), [])
  useEffect(() => { load() }, [load])

  // Send the rider position to every active order's room
  const sendPos = useCallback((p) => {
    setPos(p)
    const socket = getSocket()
    ordersRef.current.forEach((o) => socket.emit('rider:location', { orderId: o._id, lat: p.lat, lng: p.lng }))
  }, [])

  const hasActive = !!orders?.length
  // Real GPS
  useEffect(() => {
    if (!hasActive || simulate || !navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (p) => sendPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => toast.error('Location blocked. Enable GPS or use "Simulate movement"'),
      { enableHighAccuracy: true, maximumAge: 2000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [hasActive, simulate, sendPos])

  // Demo mode: move from the restaurant toward the customer in small steps
  useEffect(() => {
    if (!hasActive || !simulate) return
    const o = ordersRef.current[0]
    const from = o.restaurant?.location
    if (!from?.lat) return
    let step = 0
    const steps = 40
    const tick = () => {
      const t = Math.min(step / steps, 1)
      sendPos({ lat: from.lat + (o.address.lat - from.lat) * t, lng: from.lng + (o.address.lng - from.lng) * t })
      step++
    }
    tick()
    const id = setInterval(tick, 2500)
    return () => clearInterval(id)
  }, [hasActive, simulate, sendPos])

  const setStatus = async (o, status) => {
    try {
      await api.patch(`/delivery/orders/${o._id}/status`, { status })
      toast.success(status === 'delivered' ? 'Delivered. Great job!' : 'Delivery started')
      load()
    } catch (e) { toast.error(errMsg(e)) }
  }

  if (!orders) return <Spinner />
  if (!orders.length) return <Empty icon="📦" title={t('rider.noActive')}><p className="text-sm">{t('rider.fromTab')}</p></Empty>
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('rider.active')}</h1>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={simulate} onChange={(e) => setSimulate(e.target.checked)} /> {t('rider.simulate')}</label>
      </div>
      {orders.map((o) => (
        <div key={o._id} className="card space-y-3 p-4">
          <OrderSummary o={o} />
          <TrackMap restaurant={o.restaurant?.location} destination={o.address} rider={pos} height={260} />
          {o.status === 'ready' && <button className="btn-primary w-full" onClick={() => setStatus(o, 'out_for_delivery')}>{t('rider.pickedUp')}</button>}
          {o.status === 'out_for_delivery' && <button className="btn-primary w-full" onClick={() => setStatus(o, 'delivered')}>{t('rider.markDelivered')}</button>}
        </div>
      ))}
    </div>
  )
}

export function RiderHistory() {
  const { t } = useT()
  const [orders, setOrders] = useState(null)
  useEffect(() => { api.get('/delivery/orders/history').then((r) => setOrders(r.data.data.orders)) }, [])
  if (!orders) return <Spinner />
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">{t('rider.history')}</h1>
      <p className="mb-4 text-sm text-gray-500">{t('rider.done', { n: orders.length })}</p>
      {!orders.length ? <Empty icon="📜" title={t('rider.noHistory')} /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="card p-4"><OrderSummary o={o} /><p className="mt-1 text-xs text-gray-400">{fmtDate(o.updatedAt)}</p></div>
          ))}
        </div>
      )}
    </div>
  )
}
