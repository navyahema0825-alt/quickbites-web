import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
})

// Pull a readable message out of an axios error
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong'

// Cross-site deploys (Vercel + Render) can block cookies, so the JWT is also sent as a Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
