import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { GoogleLogin } from '@react-oauth/google'
import toast from 'react-hot-toast'
import { googleLogin, login, register } from '../../app/authSlice'
import { api, errMsg } from '../../app/api'
import { homeFor } from '../../app/utils'

const Shell = ({ title, children }) => (
  <div className="flex min-h-screen items-center justify-center bg-brand-50 p-4">
    <div className="card w-full max-w-md p-6">
      <Link to="/" className="mb-1 block text-center text-2xl font-bold text-brand-600">🍔 Quickbites</Link>
      <h1 className="mb-5 text-center text-lg font-semibold">{title}</h1>
      {children}
    </div>
  </div>
)

const googleEnabled = !!import.meta.env.VITE_GOOGLE_CLIENT_ID

function GoogleButton({ role, onDone }) {
  const dispatch = useDispatch()
  if (!googleEnabled) return null
  return (
    <div className="mt-4">
      <div className="mb-3 text-center text-xs text-gray-400">or</div>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (res) => {
            const r = await dispatch(googleLogin({ credential: res.credential, role }))
            if (googleLogin.fulfilled.match(r)) onDone(r.payload)
            else toast.error(r.payload || 'Google login failed')
          }}
          onError={() => toast.error('Google login failed')}
        />
      </div>
    </div>
  )
}

const ROLES = [
  { v: 'user', label: '🍔 Customer', demo: ['user@demo.com', 'User@123'] },
  { v: 'delivery', label: '🛵 Delivery', demo: ['rider1@demo.com', 'Rider@123'] },
  { v: 'admin', label: '🛠️ Admin', demo: ['admin@demo.com', 'Admin@123'] },
]

export function Login() {
  const [form, setForm] = useState({ email: '', password: '', role: 'user' })
  const [busy, setBusy] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const from = useLocation().state?.from

  const done = (user) => navigate(from && user.role === 'user' ? from : homeFor(user.role), { replace: true })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const r = await dispatch(login(form))
    setBusy(false)
    if (login.fulfilled.match(r)) done(r.payload)
    else toast.error(r.payload)
  }

  return (
    <Shell title="Welcome back">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">I am a</label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-100 p-1 text-sm">
            {ROLES.map((r) => (
              <button key={r.v} type="button" onClick={() => setForm({ ...form, role: r.v })}
                className={`rounded-md py-2 font-medium ${form.role === r.v ? 'bg-white text-brand-600 shadow' : 'text-gray-500'}`}>{r.label}</button>
            ))}
          </div>
        </div>
        <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label">Password</label><input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <div className="text-right text-sm"><Link to="/forgot-password" className="text-brand-600 hover:underline">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      {form.role !== 'admin' && <GoogleButton role={form.role} onDone={done} />}
      {form.role !== 'admin' && <p className="mt-5 text-center text-sm text-gray-600">New here? <Link to="/register" className="text-brand-600 hover:underline">Create an account</Link></p>}
      <button type="button" className="mt-4 w-full rounded-lg bg-gray-50 p-3 text-xs text-gray-500 hover:bg-gray-100"
        onClick={() => { const d = ROLES.find((r) => r.v === form.role).demo; setForm({ ...form, email: d[0], password: d[1] }) }}>
        Click to fill demo {form.role === 'delivery' ? 'delivery partner' : form.role} login
      </button>
    </Shell>
  )
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'user' })
  const [busy, setBusy] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const r = await dispatch(register(form))
    setBusy(false)
    if (register.fulfilled.match(r)) navigate(homeFor(r.payload.role), { replace: true })
    else toast.error(r.payload)
  }

  return (
    <Shell title="Create your account">
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 text-sm">
        {[['user', 'Customer'], ['delivery', 'Delivery partner']].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setForm({ ...form, role: v })}
            className={`rounded-md py-2 font-medium ${form.role === v ? 'bg-white shadow' : 'text-gray-500'}`}>{l}</button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Full name</label><input className="input" required value={form.name} onChange={set('name')} /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
        <div><label className="label">Password (min 6)</label><input className="input" type="password" minLength={6} required value={form.password} onChange={set('password')} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      </form>
      <GoogleButton role={form.role} onDone={(u) => navigate(homeFor(u.role), { replace: true })} />
      <p className="mt-5 text-center text-sm text-gray-600">Already registered? <Link to="/login" className="text-brand-600 hover:underline">Sign in</Link></p>
    </Shell>
  )
}

// Three steps: email -> OTP -> new password
export function ForgotPassword() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const run = async (fn) => {
    setBusy(true)
    try { await fn() } catch (e) { toast.error(errMsg(e)) }
    setBusy(false)
  }
  const sendOtp = (e) => {
    e?.preventDefault()
    return run(async () => {
      await api.post('/auth/forgot-password', { email })
      toast.success('If the email is registered, an OTP was sent')
      setStep(2)
      setCooldown(60)
    })
  }
  const verify = (e) => {
    e.preventDefault()
    return run(async () => {
      const { data } = await api.post('/auth/verify-otp', { email, otp })
      setResetToken(data.data.resetToken)
      setStep(3)
    })
  }
  const reset = (e) => {
    e.preventDefault()
    return run(async () => {
      await api.post('/auth/reset-password', { resetToken, newPassword: pw })
      toast.success('Password updated. Please sign in')
      navigate('/login')
    })
  }

  return (
    <Shell title="Reset password">
      <p className="mb-4 text-center text-xs text-gray-500">Step {step} of 3</p>
      {step === 1 && (
        <form onSubmit={sendOtp} className="space-y-4">
          <div><label className="label">Registered email</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button className="btn-primary w-full" disabled={busy}>Send OTP</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={verify} className="space-y-4">
          <p className="text-sm text-gray-600">Enter the 6-digit OTP sent to <b>{email}</b></p>
          <input className="input text-center text-xl tracking-[0.5em]" inputMode="numeric" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
          <button className="btn-primary w-full" disabled={busy || otp.length !== 6}>Verify OTP</button>
          <button type="button" className="btn-outline w-full" disabled={busy || cooldown > 0} onClick={sendOtp}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
          </button>
        </form>
      )}
      {step === 3 && (
        <form onSubmit={reset} className="space-y-4">
          <div><label className="label">New password</label><input className="input" type="password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
          <button className="btn-primary w-full" disabled={busy}>Update password</button>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link to="/login" className="text-brand-600 hover:underline">Back to sign in</Link></p>
    </Shell>
  )
}
