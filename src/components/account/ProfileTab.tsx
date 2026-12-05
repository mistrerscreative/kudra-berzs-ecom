import { useState } from 'react'
import { useCustomerStore } from '../../stores/useCustomerStore'
import { useAuthStore } from '../../stores/useAuthStore'

export function ProfileTab() {
  const { client, updateProfile } = useCustomerStore()
  const user = useAuthStore((s) => s.user)

  const [fullName, setFullName] = useState(client?.full_name ?? user?.name ?? '')
  const [email] = useState(client?.email ?? user?.email ?? '')
  const [phone, setPhone] = useState(client?.phone ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const isIncomplete = !client || !client.full_name || !client.phone

  async function handleSave(ev: React.FormEvent) {
    ev.preventDefault()
    if (!fullName.trim()) return
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      await updateProfile({ full_name: fullName.trim(), email, phone })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 px-4 py-6">
      {/* User badge */}
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center border border-[#E5E2DC]">
          <svg className="h-5 w-5 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-serif text-[#1F1F1F]">
            {client?.full_name || user?.name || 'Customer'}
          </p>
          <p className="truncate text-[11px] text-[#8A8582]">{email}</p>
        </div>
      </div>

      {/* Complete profile prompt */}
      {isIncomplete && (
        <div className="border-l-2 border-[#1F1F1F] pl-4 py-2">
          <p className="text-[11px] font-sans tracking-[0.15em] uppercase text-[#1F1F1F]">Complete your profile</p>
          <p className="mt-1 text-[11px] text-[#8A8582]">
            Fill in your details below so we can personalize your experience.
          </p>
        </div>
      )}

      {/* Form fields */}
      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] placeholder:text-[#8A8582]/40 transition-colors duration-300 outline-none focus:border-[#1F1F1F]"
          />
        </div>

        <div>
          <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            Email
          </label>
          <input
            type="email"
            value={email}
            readOnly
            className="w-full border-b border-[#E5E2DC]/50 bg-transparent py-3 font-serif text-sm text-[#8A8582] cursor-not-allowed"
          />
        </div>

        <div>
          <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+48 000 000 000"
            className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] placeholder:text-[#8A8582]/40 transition-colors duration-300 outline-none focus:border-[#1F1F1F]"
          />
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-red-600">{error}</p>
      )}

      {saved && (
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          <p className="text-[11px] text-[#8A8582]">Profile saved successfully</p>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-[#1F1F1F] py-4 text-[11px] font-sans tracking-[0.3em] uppercase text-white transition-colors duration-300 hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  )
}
