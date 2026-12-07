import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminSignIn } from '../../services/auth.service'
import { useAuthStore } from '../../stores/useAuthStore'

export const LoginPage = () => {
  const navigate = useNavigate()
  const initialize = useAuthStore((s) => s.initialize)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await adminSignIn(email, password)
      await initialize()
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="admin-mono relative flex min-h-screen items-center justify-center bg-[#0a0a0a]">
        {/* Subtle monochrome grid overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.22) 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }}
        />

        <div className="relative z-10 w-full max-w-md px-3 sm:px-4" style={{ animation: 'modalIn 0.3s ease-out' }}>
          {/* Brand */}
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-white text-[#0a0a0a] shadow-lg">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold tracking-[0.2em] text-white uppercase">ORLUM Admin</h1>
            <p className="mt-1.5 text-xs uppercase tracking-[0.18em] text-zinc-400">Atelier &amp; Store Management</p>
          </div>

          {/* Card */}
          <div className="rounded-xl border border-zinc-800 bg-white p-5 sm:p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-zinc-500">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-black transition-colors placeholder:text-zinc-400 focus:border-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-300"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-zinc-500">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-black transition-colors placeholder:text-zinc-400 focus:border-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-300"
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-100 px-4 py-2.5">
                  <svg className="h-4 w-4 shrink-0 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                  </svg>
                  <p className="text-xs font-medium text-black">{error}</p>
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#0a0a0a] py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            ORLUM · Atelier Admin Panel ·{' '}
            <a href="/" className="text-zinc-300 underline hover:text-white">
              Back to Storefront
            </a>
          </p>
        </div>
      </div>

      <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
    </>
  )
}
