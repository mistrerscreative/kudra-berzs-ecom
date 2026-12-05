import { INPUT_CLS, type AccountMode } from './StepContent'

interface BuilderContactFormProps {
  isLoggedIn: boolean
  accountMode: AccountMode
  onAccountModeChange: (mode: AccountMode) => void
  contact: { name: string; email: string; phone: string; country: string }
  onContactChange: (key: 'name' | 'email' | 'phone' | 'country', value: string) => void
  regPassword: string
  regConfirm: string
  onRegPasswordChange: (v: string) => void
  onRegConfirmChange: (v: string) => void
}

export function BuilderContactForm({
  isLoggedIn,
  accountMode,
  onAccountModeChange,
  contact,
  onContactChange,
  regPassword,
  regConfirm,
  onRegPasswordChange,
  onRegConfirmChange,
}: BuilderContactFormProps) {
  const passwordMismatch = regConfirm.length > 0 && regPassword !== regConfirm
  const passwordTooShort = regPassword.length > 0 && regPassword.length < 6

  return (
    <>
      {isLoggedIn ? (
        <div className="mb-8 flex items-center gap-3 border border-[#E5E2DC] p-4">
          <div className="w-8 h-8 rounded-full border border-[#1F1F1F] flex items-center justify-center">
            <svg className="w-4 h-4 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <p className="font-sans text-sm text-[#1F1F1F]">Signed in as {contact.email}</p>
            <p className="font-serif text-xs text-[#8A8582]">Your details are pre-filled from your account</p>
          </div>
        </div>
      ) : (
        <div className="mb-8 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onAccountModeChange('guest')}
            className={`border p-4 text-left transition-all duration-300 ${
              accountMode === 'guest' ? 'border-[#1F1F1F] bg-[#1F1F1F]/[0.03]' : 'border-[#E5E2DC] hover:border-[#8A8582]'
            }`}
          >
            <p className="font-sans text-sm text-[#1F1F1F]">Continue as Guest</p>
            <p className="font-serif text-xs text-[#8A8582] mt-1">We&apos;ll contact you by email</p>
          </button>
          <button
            type="button"
            onClick={() => onAccountModeChange('register')}
            className={`border p-4 text-left transition-all duration-300 ${
              accountMode === 'register' ? 'border-[#1F1F1F] bg-[#1F1F1F]/[0.03]' : 'border-[#E5E2DC] hover:border-[#8A8582]'
            }`}
          >
            <p className="font-sans text-sm text-[#1F1F1F]">Create Account</p>
            <p className="font-serif text-xs text-[#8A8582] mt-1">Track your order online</p>
          </button>
        </div>
      )}

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Name *</label>
            <input type="text" value={contact.name} onChange={(e) => onContactChange('name', e.target.value)} placeholder="Your full name" className={INPUT_CLS} />
          </div>
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Email *</label>
            <input type="email" value={contact.email} onChange={(e) => onContactChange('email', e.target.value)} placeholder="your@email.com" className={INPUT_CLS} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Phone *</label>
            <input type="tel" value={contact.phone} onChange={(e) => onContactChange('phone', e.target.value)} placeholder="+XX XXX XXX XXX" className={INPUT_CLS} />
          </div>
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Country</label>
            <input type="text" value={contact.country} onChange={(e) => onContactChange('country', e.target.value)} placeholder="Your country" className={INPUT_CLS} />
          </div>
        </div>

        {!isLoggedIn && accountMode === 'register' && (
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#E5E2DC]">
            <div>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Password *</label>
              <input
                type="password"
                value={regPassword}
                onChange={(e) => onRegPasswordChange(e.target.value)}
                placeholder="Min. 6 characters"
                className={`${INPUT_CLS} ${passwordTooShort ? 'border-red-400' : ''}`}
              />
              {passwordTooShort && <p className="mt-1 font-serif text-xs text-red-500">At least 6 characters</p>}
            </div>
            <div>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">Confirm *</label>
              <input
                type="password"
                value={regConfirm}
                onChange={(e) => onRegConfirmChange(e.target.value)}
                placeholder="Repeat password"
                className={`${INPUT_CLS} ${passwordMismatch ? 'border-red-400' : ''}`}
              />
              {passwordMismatch && <p className="mt-1 font-serif text-xs text-red-500">Passwords don&apos;t match</p>}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
