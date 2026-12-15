export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

export const STATUS = {
  placed: { label: 'Order placed', color: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'Preparing', color: 'bg-yellow-100 text-yellow-700' },
  ready: { label: 'Ready for pickup', color: 'bg-purple-100 text-purple-700' },
  out_for_delivery: { label: 'Out for delivery', color: 'bg-orange-100 text-orange-700' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700' },
}
export const STATUS_FLOW = ['placed', 'preparing', 'ready', 'out_for_delivery', 'delivered']

export const fmtDate = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'delivery' ? '/rider' : '/')
