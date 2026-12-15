import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { GoogleLogin } from '@react-oauth/google'
import toast from 'react-hot-toast'
import { googleLogin, login, register } from '../../app/authSlice'
import { api, errMsg } from '../../app/api'
import { homeFor } from '../../app/utils'
import { LangSwitch, useT } from '../../app/i18n'

const Shell = ({ title, children }) => (
  <div className="flex min-h-screen items-center justify-center bg-brand-50 p-4">
    <div className="card w-full max-w-md p-6">
      <div className="mb-2 flex justify-end"><LangSwitch /></div>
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
  { v: 'user', k: 'auth.customer', demo: ['user@demo.com', 'User@123'] },
  { v: 'delivery', k: 'auth.delivery', demo: ['rider1@demo.com', 'Rider@123'] },
  { v: 'admin', k: 'auth.admin', demo: ['admin@demo.com', 'Admin@123'] },
]

export function Login() {
  const { t } = useT()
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
    <Shell title={t('auth.welcome')}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">{t('auth.iam')}</label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-100 p-1 text-sm">
            {ROLES.map((r) => (
              <button key={r.v} type="button" onClick={() => setForm({ ...form, role: r.v })}
                className={`rounded-md py-2 font-medium ${form.role === r.v ? 'bg-white text-brand-600 shadow' : 'text-gray-500'}`}>{t(r.k)}</button>
            ))}
          </div>
        </div>
        <div><label className="label">{t('auth.email')}</label><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label">{t('auth.password')}</label><input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <div className="text-right text-sm"><Link to="/forgot-password" className="text-brand-600 hover:underline">{t('auth.forgot')}</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? t('auth.signingIn') : t('auth.signin')}</button>
      </form>
      {form.role !== 'admin' && <GoogleButton role={form.role} onDone={done} />}
      {form.role !== 'admin' && <p className="mt-5 text-center text-sm text-gray-600">{t('auth.newHere')} <Link to="/register" className="text-brand-600 hover:underline">{t('auth.create')}</Link></p>}
      <button type="button" className="mt-4 w-full rounded-lg bg-gray-50 p-3 text-xs text-gray-500 hover:bg-gray-100"
        onClick={() => { const d = ROLES.find((r) => r.v === form.role).demo; setForm({ ...form, email: d[0], password: d[1] }) }}>
        Click to fill demo {form.role === 'delivery' ? 'delivery partner' : form.role} login
      </button>
    </Shell>
  )
}

export function Register() {
  const { t } = useT()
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
    <Shell title={t('auth.createYour')}>
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 text-sm">
        {[['user', t('auth.customerTab')], ['delivery', t('auth.deliveryTab')]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setForm({ ...form, role: v })}
            className={`rounded-md py-2 font-medium ${form.role === v ? 'bg-white shadow' : 'text-gray-500'}`}>{l}</button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">{t('auth.fullName')}</label><input className="input" required value={form.name} onChange={set('name')} /></div>
        <div><label className="label">{t('auth.email')}</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
        <div><label className="label">{t('auth.phone')}</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
        <div><label className="label">{t('auth.passwordMin')}</label><input className="input" type="password" minLength={6} required value={form.password} onChange={set('password')} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? t('auth.creating') : t('auth.signup')}</button>
      </form>
      <GoogleButton role={form.role} onDone={(u) => navigate(homeFor(u.role), { replace: true })} />
      <p className="mt-5 text-center text-sm text-gray-600">{t('auth.already')} <Link to="/login" className="text-brand-600 hover:underline">{t('auth.signin')}</Link></p>
    </Shell>
  )
}

// Three steps: email -> OTP -> new password
export function ForgotPassword() {
  const { t } = useT()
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
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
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
    <Shell title={t('auth.reset')}>
      <p className="mb-4 text-center text-xs text-gray-500">{t('auth.step', { n: step })}</p>
      {step === 1 && (
        <form onSubmit={sendOtp} className="space-y-4">
          <div><label className="label">{t('auth.regEmail')}</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button className="btn-primary w-full" disabled={busy}>{t('auth.sendOtp')}</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={verify} className="space-y-4">
          <p className="text-sm text-gray-600">{t('auth.enterOtp')} <b>{email}</b></p>
          <input className="input text-center text-xl tracking-[0.5em]" inputMode="numeric" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
          <button className="btn-primary w-full" disabled={busy || otp.length !== 6}>{t('auth.verifyOtp')}</button>
          <button type="button" className="btn-outline w-full" disabled={busy || cooldown > 0} onClick={sendOtp}>
            {cooldown > 0 ? t('auth.resendIn', { n: cooldown }) : t('auth.resend')}
          </button>
        </form>
      )}
      {step === 3 && (
        <form onSubmit={reset} className="space-y-4">
          <div><label className="label">{t('auth.newPassword')}</label><input className="input" type="password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
          <button className="btn-primary w-full" disabled={busy}>{t('auth.update')}</button>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link to="/login" className="text-brand-600 hover:underline">{t('auth.back')}</Link></p>
    </Shell>
  )
}
