import { useState } from 'react'
import { useRoleStore } from '../../stores/useRoleStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { updateProfile } from '../../services/auth.service'

export interface AccountProfile {
  name: string
  surname: string
  email: string
  phone: string
  contract: string
}

interface ProfileSectionProps {
  profile: AccountProfile
  onProfileUpdate: (updated: AccountProfile) => void
}

export function ProfileSection({ profile, onProfileUpdate }: ProfileSectionProps) {
  const { currentRole } = useRoleStore()
  const authUser = useAuthStore((s) => s.user)

  const [profileDraft, setProfileDraft] = useState<AccountProfile>(profile)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)

  const set = (key: keyof AccountProfile) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setProfileDraft((p) => ({ ...p, [key]: e.target.value }))

  async function saveProfile() {
    if (!authUser) return
    setProfileSaving(true)
    try {
      await updateProfile(authUser.id, {
        name: profileDraft.name,
        surname: profileDraft.surname,
        phone: profileDraft.phone,
        contract: profileDraft.contract,
      })
      onProfileUpdate(profileDraft)
      setEditingProfile(false)
    } catch {
      // keep editing open on failure
    } finally {
      setProfileSaving(false)
    }
  }

  const roleBadge: Record<string, string> = {
    admin: 'bg-amber-100 text-amber-800',
    master: 'bg-purple-100 text-purple-800',
    warehouse: 'bg-blue-100 text-blue-800',
  }

  return (
    <section className="rounded-2xl border border-stone-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-stone-800">Profile</h3>
        {!editingProfile ? (
          <button
            type="button"
            onClick={() => { setProfileDraft(profile); setEditingProfile(true) }}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 transition-colors"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
            </svg>
            Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveProfile}
              disabled={profileSaving}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {profileSaving ? 'Saving\u2026' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {editingProfile ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              { key: 'name', label: 'Name' },
              { key: 'surname', label: 'Surname' },
              { key: 'email', label: 'E-Mail', type: 'email' },
              { key: 'phone', label: 'Phone', type: 'tel' },
              { key: 'contract', label: 'Contract' },
            ] as { key: keyof AccountProfile; label: string; type?: string }[]
          ).map(({ key, label, type }) => (
            <div key={key} className={key === 'email' || key === 'contract' ? 'col-span-2' : ''}>
              <label className="mb-1 block text-xs font-medium text-stone-400 uppercase tracking-wide">{label}</label>
              <input
                type={type ?? 'text'}
                value={profileDraft[key]}
                onChange={set(key)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>
          ))}
        </div>
      ) : (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {(
            [
              { label: 'Name', value: profile.name },
              { label: 'Surname', value: profile.surname },
              { label: 'E-Mail', value: profile.email },
              { label: 'Phone', value: profile.phone },
              { label: 'Contract', value: profile.contract },
              { label: 'Role', value: <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${roleBadge[currentRole] ?? 'bg-stone-100 text-stone-600'}`}>{currentRole}</span> },
            ] as { label: string; value: React.ReactNode }[]
          ).map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</dt>
              <dd className="mt-0.5 text-sm font-medium text-stone-800">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
