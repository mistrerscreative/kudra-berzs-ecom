import { useState } from 'react'
import { signIn, signUp } from '../../services/auth.service'
import { ensureCustomerClient } from '../../services/customer.service'

interface AuctionAuthGateProps {
  onAuthenticated: () => void
}

export const AuctionAuthGate = ({ onAuthenticated }: AuctionAuthGateProps) => {
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)

    try {
      if (mode === 'register') {
        if (!name.trim()) throw new Error('Please enter your full name.')
        if (password.length < 6) throw new Error('Password must be at least 6 characters.')
        const res = await signUp(email.trim(), password, name.trim())
        if (res.user) {
          try {
            await ensureCustomerClient(res.user.id, email.trim(), name.trim())
          } catch {
            // optional client row sync
          }
        }
        if (res.session) {
          onAuthenticated()
        } else {
          setNotice('Account created. Please confirm your email link, then sign in to place your bid.')
          setMode('login')
        }
      } else {
        await signIn(email.trim(), password)
        onAuthenticated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="border border-stone-200 bg-[#fbf9f6] p-6">
      <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c99252]">
            Registered Bidders Only
          </p>
          <h3 className="mt-1 text-base font-light tracking-wide text-[#14110e]">
            {mode === 'register' ? 'Create Collector Account to Bid' : 'Sign In to Place Your Bid'}
          </h3>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null) }}
            className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition ${
              mode === 'register' ? 'bg-[#14110e] text-white' : 'border border-stone-300 text-stone-600'
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null) }}
            className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition ${
              mode === 'login' ? 'bg-[#14110e] text-white' : 'border border-stone-300 text-stone-600'
            }`}
          >
            Sign In
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'register' && (
          <div>
            <label htmlFor="auctionRegName" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.2em] text-stone-500">
              Full Name
            </label>
            <input
              id="auctionRegName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Anna Bērziņa"
              className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#14110e] outline-none focus:border-[#c99252]"
            />
          </div>
        )}

        <div>
          <label htmlFor="auctionAuthEmail" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Email Address
          </label>
          <input
            id="auctionAuthEmail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="collector@domain.com"
            className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#14110e] outline-none focus:border-[#c99252]"
          />
        </div>

        <div>
          <label htmlFor="auctionAuthPassword" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Password
          </label>
          <input
            id="auctionAuthPassword"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#14110e] outline-none focus:border-[#c99252]"
          />
        </div>

        {error && (
          <p className="border-l-2 border-red-600 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="border-l-2 border-[#c99252] bg-amber-50 px-3 py-2 text-xs text-stone-800" role="status">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#14110e] px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f7f3ec] transition hover:bg-[#c99252] hover:text-[#14110e] disabled:opacity-50"
        >
          {submitting
            ? 'Please wait…'
            : mode === 'register'
              ? 'Register Account & Unlock Bidding'
              : 'Sign In & Unlock Bidding'}
        </button>
      </form>
    </div>
  )
}
