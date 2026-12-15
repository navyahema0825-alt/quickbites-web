import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api, errMsg } from '../../app/api'
import ImageUpload from '../../components/ImageUpload'
import { MapPicker } from '../../components/Maps'
import { Empty, FoodImg, Modal, Pagination, Spinner, StatusBadge, VegDot } from '../../components/ui'
import { fmtDate, money } from '../../app/utils'

const useList = (url, params) => {
  const [data, setData] = useState(null)
  const key = JSON.stringify(params)
  const load = useCallback(() => api.get(url, { params }).then((r) => setData(r.data.data)), [url, key]) // eslint-disable-line
  useEffect(() => { load() }, [load])
  return [data, load]
}

const Field = ({ label, children }) => <div><label className="label">{label}</label>{children}</div>

// ---------- Restaurants ----------
const emptyResto = { name: '', description: '', cuisine: '', address: '', deliveryFee: 30, image: '', isActive: true, location: null }

export function AdminRestaurants() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [data, reload] = useList('/admin/restaurants', { page, q })
  const [form, setForm] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const edit = (r) => setForm({ ...r, cuisine: (r.cuisine || []).join(', '), location: r.location?.lat ? r.location : null })
  const save = async (e) => {
    e.preventDefault()
    const body = { ...form, deliveryFee: Number(form.deliveryFee) }
    if (body.location) body.location = { lat: body.location.lat, lng: body.location.lng }
    try {
      if (form._id) await api.patch(`/admin/restaurants/${form._id}`, body)
      else await api.post('/admin/restaurants', body)
      toast.success('Saved')
      setForm(null)
      reload()
    } catch (err) { toast.error(errMsg(err)) }
  }
  const remove = async (r) => {
    if (!window.confirm(`Remove ${r.name}? It will be hidden from customers.`)) return
    try { await api.delete(`/admin/restaurants/${r._id}`); toast.success('Removed'); reload() } catch (err) { toast.error(errMsg(err)) }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Restaurants</h1>
        <div className="flex gap-2">
          <input className="input" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
          <button className="btn-primary whitespace-nowrap" onClick={() => setForm(emptyResto)}>+ Add restaurant</button>
        </div>
      </div>
      {!data ? <Spinner /> : !data.restaurants.length ? <Empty title="No restaurants" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">Restaurant</th><th>Address</th><th>Fee</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.restaurants.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="flex items-center gap-3 p-3"><FoodImg src={r.image} alt="" className="h-10 w-10 rounded-lg" /><div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-500">{(r.cuisine || []).join(', ')}</p></div></td>
                  <td className="max-w-[200px] truncate">{r.address}</td>
                  <td>{money(r.deliveryFee)}</td>
                  <td><span className={`rounded-full px-2 py-0.5 text-xs ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{r.isActive ? 'Active' : 'Hidden'}</span></td>
                  <td className="space-x-2 whitespace-nowrap p-3 text-right">
                    <button className="text-brand-600" onClick={() => edit(r)}>Edit</button>
                    {r.isActive && <button className="text-red-500" onClick={() => remove(r)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? 'Edit restaurant' : 'Add restaurant'} wide>
        {form && (
          <form onSubmit={save} className="space-y-3">
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
              <Field label="Cuisine (comma separated)"><input className="input" value={form.cuisine} onChange={set('cuisine')} /></Field>
              <Field label="Delivery fee (₹)"><input className="input" type="number" min="0" value={form.deliveryFee} onChange={set('deliveryFee')} /></Field>
              <Field label="Address"><input className="input" required value={form.address} onChange={set('address')} /></Field>
            </div>
            <Field label="Description"><textarea className="input" rows={2} value={form.description || ''} onChange={set('description')} /></Field>
            <Field label="Location on map (needed for live tracking)">
              <MapPicker height={220} value={form.location} onChange={(l) => setForm({ ...form, location: { lat: l.lat, lng: l.lng }, address: form.address || l.text || '' })} />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Visible to customers</label>
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary">Save</button></div>
          </form>
        )}
      </Modal>
    </div>
  )
}

// ---------- Items ----------
const emptyItem = { restaurant: '', name: '', description: '', price: '', category: 'General', image: '', isVeg: true, isAvailable: true }

export function AdminItems() {
  const [restos, setRestos] = useState([])
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [data, reload] = useList('/admin/items', { page, restaurant: filter || undefined })
  const [form, setForm] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  useEffect(() => { api.get('/admin/restaurants', { params: { limit: 100 } }).then((r) => setRestos(r.data.data.restaurants)) }, [])

  const save = async (e) => {
    e.preventDefault()
    const body = { ...form, price: Number(form.price), restaurant: form.restaurant?._id || form.restaurant }
    try {
      if (form._id) await api.patch(`/admin/items/${form._id}`, body)
      else await api.post('/admin/items', body)
      toast.success('Saved')
      setForm(null)
      reload()
    } catch (err) { toast.error(errMsg(err)) }
  }
  const toggle = async (i) => { try { await api.patch(`/admin/items/${i._id}/availability`); reload() } catch (err) { toast.error(errMsg(err)) } }
  const remove = async (i) => {
    if (!window.confirm(`Delete ${i.name}?`)) return
    try { await api.delete(`/admin/items/${i._id}`); toast.success('Deleted'); reload() } catch (err) { toast.error(errMsg(err)) }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Food items</h1>
        <div className="flex gap-2">
          <select className="input" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1) }}>
            <option value="">All restaurants</option>
            {restos.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
          </select>
          <button className="btn-primary whitespace-nowrap" onClick={() => setForm({ ...emptyItem, restaurant: filter || restos[0]?._id || '' })}>+ Add item</button>
        </div>
      </div>
      {!data ? <Spinner /> : !data.items.length ? <Empty title="No items" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">Item</th><th>Restaurant</th><th>Category</th><th>Price</th><th>Available</th><th /></tr></thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i._id} className="border-t">
                  <td className="flex items-center gap-3 p-3"><FoodImg src={i.image} alt="" className="h-10 w-10 rounded-lg" /><span className="flex items-center gap-2 font-medium"><VegDot veg={i.isVeg} />{i.name}</span></td>
                  <td>{i.restaurant?.name}</td><td>{i.category}</td><td>{money(i.price)}</td>
                  <td><button onClick={() => toggle(i)} className={`rounded-full px-3 py-0.5 text-xs ${i.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{i.isAvailable ? 'Yes' : 'No'}</button></td>
                  <td className="space-x-2 whitespace-nowrap p-3 text-right">
                    <button className="text-brand-600" onClick={() => setForm({ ...i })}>Edit</button>
                    <button className="text-red-500" onClick={() => remove(i)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? 'Edit item' : 'Add item'}>
        {form && (
          <form onSubmit={save} className="space-y-3">
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
            <Field label="Restaurant">
              <select className="input" required value={form.restaurant?._id || form.restaurant} onChange={set('restaurant')}>
                <option value="" disabled>Select…</option>
                {restos.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
              </select>
            </Field>
            <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (₹)"><input className="input" type="number" min="0" required value={form.price} onChange={set('price')} /></Field>
              <Field label="Category"><input className="input" value={form.category} onChange={set('category')} /></Field>
            </div>
            <Field label="Description"><textarea className="input" rows={2} value={form.description || ''} onChange={set('description')} /></Field>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isVeg} onChange={set('isVeg')} /> Vegetarian</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isAvailable} onChange={set('isAvailable')} /> Available</label>
            </div>
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary">Save</button></div>
          </form>
        )}
      </Modal>
    </div>
  )
}

// ---------- Orders ----------
const NEXT = { placed: ['preparing', 'Start preparing'], preparing: ['ready', 'Mark ready'] }

export function AdminOrders() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [data, reload] = useList('/admin/orders', { page, status: status || undefined })

  // Auto-refresh so new orders and rider updates appear
  useEffect(() => { const t = setInterval(reload, 8000); return () => clearInterval(t) }, [reload])

  const move = async (o, to) => {
    try { await api.patch(`/admin/orders/${o._id}/status`, { status: to }); toast.success('Updated'); reload() } catch (err) { toast.error(errMsg(err)) }
  }
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Orders</h1>
        <select className="input max-w-[200px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option>
          {['placed', 'preparing', 'ready', 'out_for_delivery', 'delivered'].map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
        </select>
      </div>
      {!data ? <Spinner /> : !data.orders.length ? <Empty icon="🧾" title="No orders" /> : (
        <div className="space-y-3">
          {data.orders.map((o) => (
            <div key={o._id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">#{o._id.slice(-6).toUpperCase()} · {o.restaurant?.name}</p>
                  <p className="text-sm text-gray-500">{o.user?.name} {o.user?.phone && `· ${o.user.phone}`} · {fmtDate(o.createdAt)}</p>
                </div>
                <div className="text-right"><p className="font-semibold">{money(o.pricing.total)}</p><StatusBadge status={o.status} /></div>
              </div>
              <p className="mt-2 text-sm text-gray-600">{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
              <p className="text-xs text-gray-500">📍 {o.address.text}</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-gray-600">{o.deliveryBoy ? `🛵 ${o.deliveryBoy.name}` : o.status === 'ready' ? 'Waiting for a rider…' : ''}</p>
                {NEXT[o.status] && <button className="btn-primary" onClick={() => move(o, NEXT[o.status][0])}>{NEXT[o.status][1]}</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  )
}

// ---------- Users ----------
export function AdminUsers() {
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [data] = useList('/admin/users', { page, role: role || undefined })
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users and riders</h1>
        <select className="input max-w-[180px]" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}>
          <option value="">All roles</option><option value="user">Customers</option><option value="delivery">Delivery partners</option><option value="admin">Admins</option>
        </select>
      </div>
      {!data ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u._id} className="border-t"><td className="p-3 font-medium">{u.name}</td><td>{u.email}</td><td>{u.phone || '-'}</td>
                  <td><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs capitalize">{u.role}</span></td><td>{fmtDate(u.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  )
}
