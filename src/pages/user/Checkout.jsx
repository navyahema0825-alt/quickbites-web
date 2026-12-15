import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { api, errMsg } from '../../app/api'
import { fetchCart } from '../../app/cartSlice'
import { MapPicker } from '../../components/Maps'
import TestPayment from '../../components/TestPayment'
import { Empty } from '../../components/ui'
import useCart from '../../hooks/useCart'
import { BillRows } from './Cart'

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = resolve
    s.onerror = () => reject(new Error('Could not load Razorpay'))
    document.body.appendChild(s)
  })

export default function Checkout() {
  const { cart } = useCart()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loc, setLoc] = useState(null) // {lat, lng, text}
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [testPay, setTestPay] = useState(null) // {order, address}: fake payment screen (dev/demo mode)

  useEffect(() => { if (loc?.text) setText(loc.text) }, [loc])

  if (!cart.items.length)
    return <Empty icon="🛒" title="Nothing to checkout"><Link to="/restaurants" className="text-brand-600">Browse restaurants</Link></Empty>

  const verify = async (payload, address) => {
    const { data } = await api.post('/payments/razorpay/verify', { ...payload, address })
    await dispatch(fetchCart())
    toast.success('Order placed!')
    navigate(`/orders/${data.data.order._id}?placed=1`, { replace: true })
  }

  const pay = async () => {
    if (!loc) return toast.error('Pick your delivery location on the map')
    if (!text.trim()) return toast.error('Enter your delivery address')
    const address = { text: text.trim(), lat: loc.lat, lng: loc.lng }
    setBusy(true)
    try {
      const { data } = await api.post('/payments/razorpay/create', { address })
      const p = data.data
      if (p.mock) {
        // Server has no Razorpay keys (demo mode): show the in-app test payment screen
        setTestPay({ order: p, address })
        return
      }
      await loadRazorpay()
      const rzp = new window.Razorpay({
        key: p.keyId,
        amount: p.amount,
        currency: p.currency,
        order_id: p.orderId,
        name: 'Quickbites',
        description: `Order from ${cart.restaurant?.name}`,
        theme: { color: '#f97316' },
        handler: async (res) => {
          try { await verify(res, address) } catch (e) { toast.error(errMsg(e)); setBusy(false) }
        },
        modal: { ondismiss: () => setBusy(false) },
      })
      rzp.on('payment.failed', (r) => { toast.error(r.error?.description || 'Payment failed'); setBusy(false) })
      rzp.open()
    } catch (e) {
      toast.error(errMsg(e))
      setBusy(false)
    }
  }

  const onTestPaid = async () => {
    const { order, address } = testPay
    try {
      await verify({ razorpay_order_id: order.orderId, razorpay_payment_id: `pay_test_${Date.now()}`, razorpay_signature: 'mock_signature' }, address)
    } catch (e) {
      toast.error(errMsg(e))
      setTestPay(null)
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {testPay && (
        <TestPayment amount={testPay.order.amount / 100} merchant={cart.restaurant?.name}
          onPaid={onTestPaid} onClose={() => { setTestPay(null); setBusy(false) }} />
      )}
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-xl font-semibold">Delivery address</h1>
        <MapPicker value={loc} onChange={setLoc} />
        <div>
          <label className="label">Full address (house no, street, landmark)</label>
          <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Pick a point on the map, then edit the address here" />
        </div>
      </div>
      <div className="card h-fit p-4">
        <h2 className="mb-1 font-semibold">Order summary</h2>
        <p className="mb-3 text-sm text-gray-500">{cart.restaurant?.name}</p>
        <ul className="mb-3 space-y-1 text-sm">
          {cart.items.map((l) => <li key={l.item} className="flex justify-between"><span>{l.qty} × {l.name}</span><span>₹{l.lineTotal}</span></li>)}
        </ul>
        <BillRows cart={cart} />
        <button className="btn-primary mt-4 w-full" disabled={busy} onClick={pay}>{busy ? 'Processing…' : 'Pay now'}</button>
        <p className="mt-2 text-center text-xs text-gray-400">Test payments only · no real money</p>
      </div>
    </div>
  )
}
