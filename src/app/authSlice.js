import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api, errMsg } from './api'
import { closeSocket } from './socket'

export const fetchMe = createAsyncThunk('auth/me', async () => {
  try {
    const { data } = await api.get('/auth/me')
    return data.data.user
  } catch {
    return null
  }
})

const authCall = (name, path) =>
  createAsyncThunk(`auth/${name}`, async (body, { rejectWithValue }) => {
    try {
      const { data } = await api.post(path, body)
      if (data.data.token) localStorage.setItem('token', data.data.token)
      return data.data.user
    } catch (e) {
      return rejectWithValue(errMsg(e))
    }
  })

export const login = authCall('login', '/auth/login')
export const register = authCall('register', '/auth/register')
export const googleLogin = authCall('google', '/auth/google')

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout').catch(() => {})
  localStorage.removeItem('token')
  closeSocket()
})

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: true },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchMe.fulfilled, (s, a) => {
      s.user = a.payload
      s.loading = false
    })
    for (const t of [login, register, googleLogin]) {
      b.addCase(t.fulfilled, (s, a) => {
        s.user = a.payload
      })
    }
    b.addCase(logout.fulfilled, (s) => {
      s.user = null
    })
  },
})

export default slice.reducer
