import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../app/api'
import { FoodCard, RestaurantCard } from '../../components/Cards'
import { Empty, FoodImg, Pagination, Spinner } from '../../components/ui'
import { money } from '../../app/utils'

export function Home() {
  const [restaurants, setRestaurants] = useState(null)
  const [items, setItems] = useState([])
  useEffect(() => {
    api.get('/restaurants?limit=6').then((r) => setRestaurants(r.data.data.restaurants))
    api.get('/items?limit=8').then((r) => setItems(r.data.data.items))
  }, [])
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-brand-500 to-orange-400 p-8 text-white md:p-12">
        <h1 className="text-3xl font-bold md:text-4xl">Hungry? Get food delivered fast.</h1>
        <p className="mt-2 max-w-md text-orange-50">Order from your favourite restaurants and track your delivery live on the map.</p>
        <Link to="/restaurants" className="mt-5 inline-block rounded-lg bg-white px-5 py-2 font-medium text-brand-600">Browse restaurants</Link>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">Restaurants near you</h2>
        {!restaurants ? <Spinner /> : restaurants.length === 0 ? <Empty title="No restaurants yet" /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
        )}
      </section>
      {items.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Popular dishes</h2>
          <div className="grid gap-4 md:grid-cols-2">{items.map((i) => <FoodCard key={i._id} item={i} showRestaurant />)}</div>
        </section>
      )}
    </div>
  )
}

export function Restaurants() {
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
        <h1 className="text-xl font-semibold">{q ? `Results for “${q}”` : 'All restaurants'}</h1>
        <input className="input max-w-xs" placeholder="Search…" defaultValue={q} key={q}
          onKeyDown={(e) => e.key === 'Enter' && setParams({ q: e.target.value })} />
      </div>
      {!data ? <Spinner /> : data.restaurants.length === 0 ? <Empty title="No restaurants found" /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.restaurants.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => setParams({ q, page: p })} />
        </>
      )}
      {dishes.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">Matching dishes</h2>
          <div className="grid gap-4 md:grid-cols-2">{dishes.map((i) => <FoodCard key={i._id} item={i} showRestaurant />)}</div>
        </section>
      )}
    </div>
  )
}

export function RestaurantDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    api.get(`/restaurants/${id}`).then((r) => setData(r.data.data)).catch(() => setError(true))
  }, [id])
  if (error) return <Empty icon="😕" title="Restaurant not found"><Link to="/restaurants" className="text-brand-600">Back to restaurants</Link></Empty>
  if (!data) return <Spinner />
  const { restaurant: r, items } = data
  const groups = items.reduce((acc, i) => ((acc[i.category || 'Other'] ||= []).push(i), acc), {})
  return (
    <div>
      <div className="card mb-6 flex flex-col gap-4 overflow-hidden sm:flex-row">
        <FoodImg src={r.image} alt={r.name} className="h-48 w-full sm:h-auto sm:w-64" />
        <div className="p-4">
          <h1 className="text-2xl font-bold">{r.name}</h1>
          <p className="text-gray-500">{(r.cuisine || []).join(' · ')}</p>
          {r.description && <p className="mt-2 text-sm">{r.description}</p>}
          <p className="mt-3 text-sm text-gray-600">📍 {r.address}</p>
          <p className="text-sm text-gray-600">🛵 Delivery fee {money(r.deliveryFee)}</p>
        </div>
      </div>
      {items.length === 0 && <Empty title="No dishes on the menu yet" />}
      {Object.entries(groups).map(([cat, list]) => (
        <section key={cat} className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">{cat}</h2>
          <div className="grid gap-4 md:grid-cols-2">{list.map((i) => <FoodCard key={i._id} item={i} />)}</div>
        </section>
      ))}
    </div>
  )
}
