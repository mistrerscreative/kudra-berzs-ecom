import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/useAuthStore'
import { updateProfile, updatePassword, getProfile } from '../../services/auth.service'
import { useUIStore } from '../../stores/useUIStore'
import type { Profile } from '../../services/auth.service'

export function MyAccountPage() {
  const user = useAuthStore((s) => s.user)
  const showToast = useUIStore((s) => s.showToast)

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Profile form
  const [name, setName] = useState('')
  const [surname, setSurname] = useState('')
  const [phone, setPhone] = useState('')

  // Password form
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getProfile(user.id)
      .then((p) => {
        setProfile(p)
        setName(p.name)
        setSurname(p.surname)
        setPhone(p.phone)
      })
      .catch(() => showToast('Failed to load profile', 'error'))
      .finally(() => setLoading(false))
  }, [user, showToast])

  async function handleSaveProfile() {
    if (!user) return
    setSaving(true)
    try {
      const updated = await updateProfile(user.id, { name, surname, phone })
      setProfile(updated)
      showToast('Profile updated', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePassword() {
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error')
      return
    }
    setSavingPassword(true)
    try {
      await updatePassword(newPassword)
      showToast('Password changed successfully', 'success')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to change password', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
      </div>
    )
  }

  const inputCls = 'w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none'
  const labelCls = 'block text-xs font-medium uppercase tracking-wider text-stone-400 mb-1.5'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800">My Account</h1>
        <p className="text-sm text-stone-500 mt-1">Manage your profile and security</p>
      </div>

      {/* Profile section */}
      <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-400 mb-4">Profile</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>First Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
                placeholder="First name"
              />
            </div>
            <div>
              <label className={labelCls}>Last Name</label>
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                className={inputCls}
                placeholder="Last name"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              value={profile?.email ?? ''}
              disabled
              className={`${inputCls} bg-stone-50 text-stone-400 cursor-not-allowed`}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
              placeholder="Phone number"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-400">
              Role: <span className="font-semibold text-stone-600 capitalize">{profile?.role}</span>
            </span>
            <span className="text-xs text-stone-400">
              Joined: {profile ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
            </span>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={saving}
              className="rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </div>

      {/* Password section */}
      <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-400 mb-4">Change Password</h2>
        <div className="space-y-4">
          <div>
            <label className={labelCls}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputCls}
              placeholder="Min. 6 characters"
            />
          </div>
          <div>
            <label className={labelCls}>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputCls}
              placeholder="Repeat password"
              onKeyDown={(e) => { if (e.key === 'Enter') handleChangePassword() }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={savingPassword}
              className="rounded-lg bg-stone-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-900 disabled:opacity-50 transition-colors"
            >
              {savingPassword ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
