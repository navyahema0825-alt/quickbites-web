import { useState } from 'react'
import { useT } from '../app/i18n'

// A fake payment screen for demos. It never talks to a real gateway and no real money moves.
// Card 4111 1111 1111 1111 succeeds, 4000 0000 0000 0002 is declined. UPI success@upi succeeds, failure@upi fails.
const SUCCESS_CARD = '4111111111111111'
const DECLINED_CARD = '4000000000000002'

const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
const fmtExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function validateCard({ number, expiry, cvv, name }) {
  const n = number.replace(/\s/g, '')
  if (n.length !== 16) return 'Enter a 16-digit card number'
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry)
  if (!m || +m[1] < 1 || +m[1] > 12) return 'Enter expiry as MM/YY'
  const exp = new Date(2000 + +m[2], +m[1], 0, 23, 59)
  if (exp < new Date()) return 'This card has expired'
  if (!/^\d{3}$/.test(cvv)) return 'Enter the 3-digit CVV'
  if (!name.trim()) return 'Enter the name on the card'
  if (n === DECLINED_CARD) return 'Payment declined by the bank (test card)'
  if (n !== SUCCESS_CARD) return 'Not a test card. Use 4111 1111 1111 1111'
  return null
}

function validateUpi(upi) {
  if (!/^[\w.-]+@[\w]+$/.test(upi)) return 'Enter a valid UPI ID, e.g. success@upi'
  if (upi.toLowerCase() === 'failure@upi') return 'Payment failed. The UPI request was declined (test)'
  if (upi.toLowerCase() !== 'success@upi') return 'Not a test UPI ID. Use success@upi'
  return null
}

export default function TestPayment({ amount, merchant, onPaid, onClose }) {
  const { t } = useT()
  const [tab, setTab] = useState('card')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [upi, setUpi] = useState('')
  const [state, setState] = useState('idle') // idle | processing | success
  const [error, setError] = useState('')

  const pay = (e) => {
    e.preventDefault()
    const err = tab === 'card' ? validateCard(card) : validateUpi(upi)
    setError('')
    setState('processing')
    // Pretend to contact the bank
    setTimeout(() => {
      if (err) {
        setError(err)
        setState('idle')
        return
      }
      setState('success')
      setTimeout(onPaid, 900)
    }, 1600)
  }

  const busy = state !== 'idle'
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="bg-slate-800 p-4 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-300">{merchant || 'Quickbites'}</p>
              <p className="text-2xl font-bold">₹{amount}</p>
            </div>
            {!busy && <button onClick={onClose} className="text-2xl leading-none text-slate-300 hover:text-white" aria-label="Close">×</button>}
          </div>
          <p className="mt-2 inline-block rounded bg-yellow-400 px-2 py-0.5 text-[11px] font-bold text-slate-900">{t('pay.test')}</p>
        </div>

        {state === 'success' ? (
          <div className="py-14 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">✓</div>
            <p className="text-lg font-semibold">{t('pay.success')}</p>
            <p className="text-sm text-gray-500">{t('pay.placing')}</p>
          </div>
        ) : (
          <form onSubmit={pay} className="space-y-3 p-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 text-sm">
              {[['card', t('pay.card')], ['upi', t('pay.upi')]].map(([v, l]) => (
                <button key={v} type="button" disabled={busy} onClick={() => { setTab(v); setError('') }}
                  className={`rounded-md py-1.5 font-medium ${tab === v ? 'bg-white shadow' : 'text-gray-500'}`}>{l}</button>
              ))}
            </div>

            {tab === 'card' ? (
              <>
                <input className="input" inputMode="numeric" placeholder={t('pay.cardNumber')} value={card.number} disabled={busy}
                  onChange={(e) => setCard({ ...card, number: fmtCard(e.target.value) })} />
                <div className="grid grid-cols-2 gap-3">
                  <input className="input" inputMode="numeric" placeholder="MM/YY" value={card.expiry} disabled={busy}
                    onChange={(e) => setCard({ ...card, expiry: fmtExpiry(e.target.value) })} />
                  <input className="input" inputMode="numeric" type="password" placeholder="CVV" maxLength={3} value={card.cvv} disabled={busy}
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                </div>
                <input className="input" placeholder={t('pay.name')} value={card.name} disabled={busy}
                  onChange={(e) => setCard({ ...card, name: e.target.value })} />
                <button type="button" disabled={busy} className="text-xs text-brand-600 hover:underline"
                  onClick={() => setCard({ number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123', name: 'Test User' })}>
                  {t('pay.fillCard')}
                </button>
              </>
            ) : (
              <>
                <input className="input" placeholder={t('pay.upiId')} value={upi} disabled={busy} onChange={(e) => setUpi(e.target.value.trim())} />
                <button type="button" disabled={busy} className="text-xs text-brand-600 hover:underline" onClick={() => setUpi('success@upi')}>{t('pay.fillUpi')}</button>
              </>
            )}

            {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

            <button className="btn-primary w-full py-3" disabled={busy}>
              {state === 'processing' ? t('pay.processing') : t('pay.pay', { amount })}
            </button>
            <div className="rounded-lg bg-gray-50 p-2 text-[11px] leading-relaxed text-gray-500">
              <b>Test details:</b> card 4111 1111 1111 1111, any future expiry, any CVV (4000 0000 0000 0002 is declined).
              UPI: success@upi (failure@upi fails).
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
