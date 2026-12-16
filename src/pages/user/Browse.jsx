import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../app/api'
import { FoodCard, RestaurantCard } from '../../components/Cards'
import { Empty, FoodImg, Pagination, Spinner } from '../../components/ui'
import { money } from '../../app/utils'
import { useT } from '../../app/i18n'

export function Home() {
  const { t } = useT()
  const [restaurants, setRestaurants] = useState(null)
  const [items, setItems] = useState([])
  useEffect(() => {
    api.get('/restaurants?limit=6').then((r) => setRestaurants(r.data.data.restaurants))
    api.get('/items?limit=8').then((r) => setItems(r.data.data.items))
  }, [])
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-brand-500 to-orange-400 p-8 text-white md:p-12">
        <h1 className="text-3xl font-bold md:text-4xl">{t('home.title')}</h1>
        <p className="mt-2 max-w-md text-orange-50">{t('home.sub')}</p>
        <Link to="/restaurants" className="mt-5 inline-block rounded-lg bg-white px-5 py-2 font-medium text-brand-600">{t('home.browse')}</Link>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">{t('home.near')}</h2>
        {!restaurants ? <Spinner /> : restaurants.length === 0 ? <Empty title={t('home.none')} /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
        )}
      </section>
      {items.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">{t('home.popular')}</h2>
          <div className="grid gap-4 md:grid-cols-2">{items.map((i) => <FoodCard key={i._id} item={i} showRestaurant />)}</div>
        </section>
      )}
    </div>
  )
}

export function Restaurants() {
  const { t } = useT()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const page = Number(params.get('page') || 1)
  const [data, setData] = useState(null)
  const [dishes, setDishes] = useState([])

  useEffect(() => {
    setData(null)
    api.get('/restaurants', { params: { q, page, limit: 9 } }).then((r) => setData(r.data.data))
    if (q) api.get('/items', { params: { q, limit: 6 } }).then((r) => setDishes(r.data.data.items))
    else setDishes([])
  }, [q, page])

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{q ? t('rest.results', { q }) : t('rest.all')}</h1>
        <input className="input max-w-xs" placeholder={t('rest.search')} defaultValue={q} key={q}
          onKeyDown={(e) => e.key === 'Enter' && setParams({ q: e.target.value })} />
      </div>
      {!data ? <Spinner /> : data.restaurants.length === 0 ? <Empty title={t('rest.none')} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => setParams({ q, page: p })} />
        </>
      )}
      {dishes.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">{t('rest.dishes')}</h2>
          <div className="grid gap-4 md:grid-cols-2">{dishes.map((i) => <FoodCard key={i._id} item={i} showRestaurant />)}</div>
        </section>
      )}
    </div>
  )
}

export function RestaurantDetail() {
  const { t, tr } = useT()
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    api.get(`/restaurants/${id}`).then((r) => setData(r.data.data)).catch(() => setError(true))
  }, [id])
  if (error) return <Empty icon="😕" title={t('rest.notFound')}><Link to="/restaurants" className="text-brand-600">{t('rest.back')}</Link></Empty>
  if (!data) return <Spinner />
  const { restaurant: r, items } = data
  const groups = items.reduce((acc, i) => ((acc[tr(i, 'category') || t('item.other')] ||= []).push(i), acc), {})
  return (
    <div>
      <div className="card mb-6 flex flex-col gap-4 overflow-hidden sm:flex-row">
        <FoodImg src={r.image} alt={tr(r)} className="h-48 w-full sm:h-auto sm:w-64" />
        <div className="p-4">
          <h1 className="text-2xl font-bold">{tr(r)}</h1>
          <p className="text-gray-500">{(tr(r, 'cuisine') || []).join(' · ')}</p>
          {r.description && <p className="mt-2 text-sm">{tr(r, 'description')}</p>}
          <p className="mt-3 text-sm text-gray-600">📍 {tr(r, 'address')}</p>
          <p className="text-sm text-gray-600">🛵 {t('card.feeLine')} {money(r.deliveryFee)}</p>
        </div>
      </div>
      {items.length === 0 && <Empty title={t('rest.noDishes')} />}
      {Object.entries(groups).map(([cat, list]) => (
        <section key={cat} className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">{cat}</h2>
          <div className="grid gap-4 md:grid-cols-2">{list.map((i) => <FoodCard key={i._id} item={i} />)}</div>
        </section>
      ))}
    </div>
  )
}
