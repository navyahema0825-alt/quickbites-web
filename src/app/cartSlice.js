import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api, errMsg } from './api'

const EMPTY = { restaurant: null, items: [], subtotal: 0, deliveryFee: 0, total: 0 }

export const fetchCart = createAsyncThunk('cart/fetch', async () => (await api.get('/cart')).data.data.cart)

export const addToCart = createAsyncThunk('cart/add', async ({ itemId, qty = 1 }, { rejectWithValue }) => {
  try {
    return (await api.post('/cart/items', { itemId, qty })).data.data.cart
  } catch (e) {
    return rejectWithValue({ message: errMsg(e), code: e?.response?.data?.code })
  }
})

export const setQty = createAsyncThunk('cart/qty', async ({ itemId, qty }, { rejectWithValue }) => {
  try {
    return (await api.patch(`/cart/items/${itemId}`, { qty })).data.data.cart
  } catch (e) {
    return rejectWithValue({ message: errMsg(e) })
  }
})

export const clearCart = createAsyncThunk('cart/clear', async () => (await api.delete('/cart')).data.data.cart)

const slice = createSlice({
  name: 'cart',
  initialState: { cart: EMPTY },
  reducers: { resetCart: (s) => { s.cart = EMPTY } },
  extraReducers: (b) => {
    for (const t of [fetchCart, addToCart, setQty, clearCart]) {
      b.addCase(t.fulfilled, (s, a) => { s.cart = a.payload })
    }
  },
})

export const { resetCart } = slice.actions
export default slice.reducer
