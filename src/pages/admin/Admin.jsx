import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api, errMsg } from '../../app/api'
import ImageUpload from '../../components/ImageUpload'
import { MapPicker } from '../../components/Maps'
import { Empty, FoodImg, Modal, Pagination, Spinner, StatusBadge, VegDot } from '../../components/ui'
import { fmtDate, money } from '../../app/utils'
import { useT } from '../../app/i18n'

const useList = (url, params) => {
  const [data, setData] = useState(null)
  const key = JSON.stringify(params)
  const load = useCallback(() => api.get(url, { params }).then((r) => setData(r.data.data)), [url, key]) // eslint-disable-line
  useEffect(() => { load() }, [load])
  return [data, load]
}

const Field = ({ label, children }) => <div><label className="label">{label}</label>{children}</div>

// Optional Hindi and Telugu text; English is shown when these are empty
function Translations({ form, setForm, fields }) {
  const { t } = useT()
  const set = (lang, field, value) => setForm({ ...form, i18n: { ...form.i18n, [lang]: { ...form.i18n?.[lang], [field]: value } } })
  return ['hi', 'te'].map((lang) => (
    <fieldset key={lang} className="space-y-2 rounded-lg border border-gray-200 p-3">
      <legend className="px-1 text-xs font-semibold text-gray-500">{t(`ad.${lang}`)} ({t('ad.optional')})</legend>
      {fields.map(([field, label]) => (
        <Field key={field} label={t(label)}><input className="input" lang={lang} value={form.i18n?.[lang]?.[field] || ''} onChange={(e) => set(lang, field, e.target.value)} /></Field>
      ))}
    </fieldset>
  ))
}

// ---------- Restaurants ----------
const emptyResto = { name: '', description: '', cuisine: '', address: '', deliveryFee: 30, image: '', isActive: true, location: null }

export function AdminRestaurants() {
  const { t, tr } = useT()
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
      toast.success(t('ad.saved'))
      setForm(null)
      reload()
    } catch (err) { toast.error(errMsg(err)) }
  }
  const remove = async (r) => {
    if (!window.confirm(t('ad.confirmResto', { name: tr(r) }))) return
    try { await api.delete(`/admin/restaurants/${r._id}`); toast.success(t('ad.removed')); reload() } catch (err) { toast.error(errMsg(err)) }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('ad.restaurants')}</h1>
        <div className="flex gap-2">
          <input className="input" placeholder={t('ad.search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
          <button className="btn-primary whitespace-nowrap" onClick={() => setForm(emptyResto)}>{t('ad.addResto')}</button>
        </div>
      </div>
      {!data ? <Spinner /> : !data.restaurants.length ? <Empty title={t('ad.noResto')} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">{t('ad.restaurant')}</th><th>{t('ad.address')}</th><th>{t('ad.fee')}</th><th>{t('ad.status')}</th><th /></tr></thead>
            <tbody>
              {data.restaurants.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="flex items-center gap-3 p-3"><FoodImg src={r.image} alt="" className="h-10 w-10 rounded-lg" /><div><p className="font-medium">{tr(r)}</p><p className="text-xs text-gray-500">{(tr(r, 'cuisine') || []).join(', ')}</p></div></td>
                  <td className="max-w-[200px] truncate">{tr(r, 'address')}</td>
                  <td>{money(r.deliveryFee)}</td>
                  <td><span className={`rounded-full px-2 py-0.5 text-xs ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{r.isActive ? t('ad.active') : t('ad.hidden')}</span></td>
                  <td className="space-x-2 whitespace-nowrap p-3 text-right">
                    <button className="text-brand-600" onClick={() => edit(r)}>{t('ad.edit')}</button>
                    {r.isActive && <button className="text-red-500" onClick={() => remove(r)}>{t('ad.delete')}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? t('ad.editResto') : t('ad.newResto')} wide>
        {form && (
          <form onSubmit={save} className="space-y-3">
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('ad.name')}><input className="input" required value={form.name} onChange={set('name')} /></Field>
              <Field label={t('ad.cuisine')}><input className="input" value={form.cuisine} onChange={set('cuisine')} /></Field>
              <Field label={t('ad.deliveryFee')}><input className="input" type="number" min="0" value={form.deliveryFee} onChange={set('deliveryFee')} /></Field>
              <Field label={t('ad.address')}><input className="input" required value={form.address} onChange={set('address')} /></Field>
            </div>
            <Field label={t('ad.desc')}><textarea className="input" rows={2} value={form.description || ''} onChange={set('description')} /></Field>
            <Field label={t('ad.location')}>
              <MapPicker height={220} value={form.location} onChange={(l) => setForm({ ...form, location: { lat: l.lat, lng: l.lng }, address: form.address || l.text || '' })} />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> {t('ad.visible')}</label>
            <Translations form={form} setForm={setForm} fields={[['name', 'ad.name'], ['description', 'ad.desc'], ['address', 'ad.address']]} />
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setForm(null)}>{t('ad.cancel')}</button><button className="btn-primary">{t('ad.save')}</button></div>
          </form>
        )}
      </Modal>
    </div>
  )
}

// ---------- Items ----------
const emptyItem = { restaurant: '', name: '', description: '', price: '', category: 'General', image: '', isVeg: true, isAvailable: true }

export function AdminItems() {
  const { t, tr } = useT()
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
      toast.success(t('ad.saved'))
      setForm(null)
      reload()
    } catch (err) { toast.error(errMsg(err)) }
  }
  const toggle = async (i) => { try { await api.patch(`/admin/items/${i._id}/availability`); reload() } catch (err) { toast.error(errMsg(err)) } }
  const remove = async (i) => {
    if (!window.confirm(t('ad.confirmItem', { name: tr(i) }))) return
    try { await api.delete(`/admin/items/${i._id}`); toast.success(t('ad.deleted')); reload() } catch (err) { toast.error(errMsg(err)) }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('ad.items')}</h1>
        <div className="flex gap-2">
          <select className="input" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1) }}>
            <option value="">{t('ad.allResto')}</option>
            {restos.map((r) => <option key={r._id} value={r._id}>{tr(r)}</option>)}
          </select>
          <button className="btn-primary whitespace-nowrap" onClick={() => setForm({ ...emptyItem, restaurant: filter || restos[0]?._id || '' })}>{t('ad.addItem')}</button>
        </div>
      </div>
      {!data ? <Spinner /> : !data.items.length ? <Empty title={t('ad.noItems')} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">{t('ad.item')}</th><th>{t('ad.restaurant')}</th><th>{t('ad.category')}</th><th>{t('ad.price')}</th><th>{t('ad.available')}</th><th /></tr></thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i._id} className="border-t">
                  <td className="flex items-center gap-3 p-3"><FoodImg src={i.image} alt="" className="h-10 w-10 rounded-lg" /><span className="flex items-center gap-2 font-medium"><VegDot veg={i.isVeg} />{tr(i)}</span></td>
                  <td>{tr(i.restaurant)}</td><td>{tr(i, 'category')}</td><td>{money(i.price)}</td>
                  <td><button onClick={() => toggle(i)} className={`rounded-full px-3 py-0.5 text-xs ${i.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{i.isAvailable ? t('ad.yes') : t('ad.no')}</button></td>
                  <td className="space-x-2 whitespace-nowrap p-3 text-right">
                    <button className="text-brand-600" onClick={() => setForm({ ...i })}>{t('ad.edit')}</button>
                    <button className="text-red-500" onClick={() => remove(i)}>{t('ad.delete')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? t('ad.editItem') : t('ad.newItem')}>
        {form && (
          <form onSubmit={save} className="space-y-3">
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
            <Field label={t('ad.restaurant')}>
              <select className="input" required value={form.restaurant?._id || form.restaurant} onChange={set('restaurant')}>
                <option value="" disabled>{t('ad.select')}</option>
                {restos.map((r) => <option key={r._id} value={r._id}>{tr(r)}</option>)}
              </select>
            </Field>
            <Field label={t('ad.name')}><input className="input" required value={form.name} onChange={set('name')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('ad.priceR')}><input className="input" type="number" min="0" required value={form.price} onChange={set('price')} /></Field>
              <Field label={t('ad.category')}><input className="input" value={form.category} onChange={set('category')} /></Field>
            </div>
            <Field label={t('ad.desc')}><textarea className="input" rows={2} value={form.description || ''} onChange={set('description')} /></Field>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isVeg} onChange={set('isVeg')} /> {t('ad.vegetarian')}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isAvailable} onChange={set('isAvailable')} /> {t('ad.available')}</label>
            </div>
            <Translations form={form} setForm={setForm} fields={[['name', 'ad.name'], ['description', 'ad.desc'], ['category', 'ad.category']]} />
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setForm(null)}>{t('ad.cancel')}</button><button className="btn-primary">{t('ad.save')}</button></div>
          </form>
        )}
      </Modal>
    </div>
  )
}

// ---------- Orders ----------
const NEXT = { placed: ['preparing', 'ad.startPrep'], preparing: ['ready', 'ad.markReady'] }

export function AdminOrders() {
  const { t, tr } = useT()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [data, reload] = useList('/admin/orders', { page, status: status || undefined })

  // Auto-refresh so new orders and rider updates appear
  useEffect(() => { const timer = setInterval(reload, 8000); return () => clearInterval(timer) }, [reload])

  const move = async (o, to) => {
    try { await api.patch(`/admin/orders/${o._id}/status`, { status: to }); toast.success(t('ad.updated')); reload() } catch (err) { toast.error(errMsg(err)) }
  }
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('ad.orders')}</h1>
        <select className="input max-w-[200px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          <option value="">{t('ad.allStatus')}</option>
          {['placed', 'preparing', 'ready', 'out_for_delivery', 'delivered'].map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select>
      </div>
      {!data ? <Spinner /> : !data.orders.length ? <Empty icon="🧾" title={t('ad.noOrders')} /> : (
        <div className="space-y-3">
          {data.orders.map((o) => (
            <div key={o._id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">#{o._id.slice(-6).toUpperCase()} · {tr(o.restaurant)}</p>
                  <p className="text-sm text-gray-500">{o.user?.name} {o.user?.phone && `· ${o.user.phone}`} · {fmtDate(o.createdAt)}</p>
                </div>
                <div className="text-right"><p className="font-semibold">{money(o.pricing.total)}</p><StatusBadge status={o.status} /></div>
              </div>
              <p className="mt-2 text-sm text-gray-600">{o.items.map((i) => `${i.qty}× ${tr(i)}`).join(', ')}</p>
              <p className="text-xs text-gray-500">📍 {o.address.text}</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-gray-600">{o.deliveryBoy ? `🛵 ${o.deliveryBoy.name}` : o.status === 'ready' ? t('ad.waitRider') : ''}</p>
                {NEXT[o.status] && <button className="btn-primary" onClick={() => move(o, NEXT[o.status][0])}>{t(NEXT[o.status][1])}</button>}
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
  const { t } = useT()
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [data] = useList('/admin/users', { page, role: role || undefined })
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t('ad.users')}</h1>
        <select className="input max-w-[180px]" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}>
          <option value="">{t('ad.allRoles')}</option><option value="user">{t('ad.customers')}</option><option value="delivery">{t('ad.riders')}</option><option value="admin">{t('ad.admins')}</option>
        </select>
      </div>
      {!data ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="p-3">{t('ad.name')}</th><th>{t('ad.email')}</th><th>{t('ad.phone')}</th><th>{t('ad.role')}</th><th>{t('ad.joined')}</th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u._id} className="border-t"><td className="p-3 font-medium">{u.name}</td><td>{u.email}</td><td>{u.phone || '-'}</td>
                  <td><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs capitalize">{t(`role.${u.role}`)}</span></td><td>{fmtDate(u.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  )
}
