import { useState } from 'react'
import { useRoleStore } from '../../stores/useRoleStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { ProfileSection, type AccountProfile } from './ProfileSection'
import { PasswordSection } from './PasswordSection'
import { TodoSection } from './TodoSection'

export function PersonalAccountModal({ onClose }: { onClose: () => void }) {
  const { currentRole } = useRoleStore()
  const authUser = useAuthStore((s) => s.user)

  const [profile, setProfile] = useState<AccountProfile>({
    name: authUser?.name ?? '',
    surname: authUser?.surname ?? '',
    email: authUser?.email ?? '',
    phone: authUser?.phone ?? '',
    contract: authUser?.contract ?? '',
  })

  const roleBadge: Record<string, string> = {
    admin: 'bg-amber-100 text-amber-800',
    master: 'bg-purple-100 text-purple-800',
    warehouse: 'bg-blue-100 text-blue-800',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="flex h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-4 sm:px-6 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-stone-900">{profile.name} {profile.surname}</p>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${roleBadge[currentRole] ?? 'bg-stone-100 text-stone-600'}`}>
                {currentRole}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
          <ProfileSection profile={profile} onProfileUpdate={setProfile} />
          <PasswordSection />
          <TodoSection />
        </div>
      </div>
    </div>
  )
}
