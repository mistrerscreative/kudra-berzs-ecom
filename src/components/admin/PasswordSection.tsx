import { useState } from 'react'
import { useAuthStore } from '../../stores/useAuthStore'
import { updatePassword, signIn } from '../../services/auth.service'

export function PasswordSection() {
  const authUser = useAuthStore((s) => s.user)

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [pwVisible, setPwVisible] = useState({ current: false, next: false, confirm: false })
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)

  async function handlePasswordSave() {
    setPwError('')
    setPwSuccess(false)
    if (!pwForm.current) { setPwError('Enter your current password.'); return }
    if (pwForm.next.length < 8) { setPwError('New password must be at least 8 characters.'); return }
    if (pwForm.next !== pwForm.confirm) { setPwError('Passwords do not match.'); return }

    setPwSaving(true)
    try {
      // Verify current password by re-signing in
      await signIn(authUser?.email ?? '', pwForm.current)
      await updatePassword(pwForm.next)
      setPwSuccess(true)
      setPwForm({ current: '', next: '', confirm: '' })
      setTimeout(() => setPwSuccess(false), 3000)
    } catch {
      setPwError('Current password is incorrect or update failed.')
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 p-5">
      <h3 className="mb-4 font-semibold text-stone-800">Change Password</h3>
      <div className="space-y-3">
        {(
          [
            { key: 'current', label: 'Current password' },
            { key: 'next', label: 'New password' },
            { key: 'confirm', label: 'Confirm new password' },
          ] as { key: keyof typeof pwForm; label: string }[]
        ).map(({ key, label }) => (
          <div key={key}>
            <label className="mb-1 block text-xs font-medium text-stone-400 uppercase tracking-wide">{label}</label>
            <div className="relative">
              <input
                type={pwVisible[key] ? 'text' : 'password'}
                value={pwForm[key]}
                onChange={(e) => setPwForm((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 pr-10 text-sm text-stone-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
                onKeyDown={(e) => { if (e.key === 'Enter') handlePasswordSave() }}
              />
              <button
                type="button"
                onClick={() => setPwVisible((p) => ({ ...p, [key]: !p[key] }))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {pwVisible[key] ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.641 0-8.58-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        ))}
        {pwError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{pwError}</p>}
        {pwSuccess && <p className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">Password changed successfully.</p>}
        <button
          type="button"
          onClick={handlePasswordSave}
          disabled={pwSaving}
          className="w-full rounded-xl bg-stone-900 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition-colors disabled:opacity-50"
        >
          {pwSaving ? 'Updating\u2026' : 'Update Password'}
        </button>
      </div>
    </section>
  )
}
