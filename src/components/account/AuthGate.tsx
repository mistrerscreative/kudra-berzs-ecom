import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { signIn, signUp } from '../../services/auth.service'
import { useAuthStore } from '../../stores/useAuthStore'

type ActiveTab = 'signin' | 'register'
type FormStatus = 'idle' | 'loading' | 'success' | 'registered'

interface AuthGateProps {
  initialTab?: ActiveTab
  onSuccess?: () => void
  onRegistered?: () => void
}

export function AuthGate({ initialTab = 'signin', onSuccess, onRegistered }: AuthGateProps) {
  const { t } = useTranslation()
  const [tab, setTab] = useState<ActiveTab>(initialTab)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState<FormStatus>('idle')
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
    confirmPassword?: string
    fullName?: string
    general?: string
  }>({})

  function resetForm() {
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setFullName('')
    setShowPassword(false)
    setErrors({})
    setStatus('idle')
  }

  function switchTab(next: ActiveTab) {
    if (next === tab) return
    resetForm()
    setTab(next)
  }

  function validateSignIn() {
    const e: typeof errors = {}
    if (!email.trim() || !email.includes('@')) e.email = t('auth.validEmail')
    if (!password) e.password = t('auth.passwordRequired')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function validateRegister() {
    const e: typeof errors = {}
    if (!fullName.trim()) e.fullName = t('auth.nameRequired')
    if (!email.trim() || !email.includes('@')) e.email = t('auth.validEmail')
    if (!password || password.length < 6) e.password = t('auth.minPassword')
    if (password !== confirmPassword) e.confirmPassword = t('auth.passwordsMismatch')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSignIn(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validateSignIn()) return
    setStatus('loading')
    setErrors({})
    try {
      await signIn(email, password)
      await useAuthStore.getState().initialize()
      setStatus('success')
      onSuccess?.()
    } catch {
      setStatus('idle')
      setErrors({ general: t('auth.invalidCredentials') })
    }
  }

  async function handleRegister(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validateRegister()) return
    setStatus('loading')
    setErrors({})
    try {
      const result = await signUp(email, password, fullName.trim())
      if (result.session) {
        setStatus('success')
        await useAuthStore.getState().initialize()
        onRegistered?.()
      } else {
        setStatus('registered')
      }
    } catch (err: unknown) {
      setStatus('idle')
      const message = err instanceof Error ? err.message : t('auth.registrationFailed')
      setErrors({ general: message })
    }
  }

  if (status === 'success') {
    return null
  }

  if (status === 'registered') {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <div className="w-12 h-12 rounded-full border border-[#E5E2DC] flex items-center justify-center">
          <svg className="h-6 w-6 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
          </svg>
        </div>
        <p className="font-sans text-sm text-[#1F1F1F]">{t('auth.accountCreated')}</p>
        <p className="text-center font-serif text-xs text-[#8A8582]">{t('auth.checkEmail')}</p>
      </div>
    )
  }

  const eyeToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((p) => !p)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
    >
      {showPassword ? (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
        </svg>
      ) : (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
      )}
    </button>
  )

  const isLoading = status === 'loading'

  const inputCls = (hasError: boolean) =>
    `w-full border-b bg-transparent py-3 pl-8 pr-3 font-serif text-sm text-[#1F1F1F] placeholder-[#8A8582]/60 focus:outline-none transition-colors duration-300 ${
      hasError ? 'border-red-400' : 'border-[#E5E2DC] focus:border-[#1F1F1F]'
    }`

  const inputWithEyeCls = (hasError: boolean) =>
    `w-full border-b bg-transparent py-3 pl-8 pr-9 font-serif text-sm text-[#1F1F1F] placeholder-[#8A8582]/60 focus:outline-none transition-colors duration-300 ${
      hasError ? 'border-red-400' : 'border-[#E5E2DC] focus:border-[#1F1F1F]'
    }`

  return (
    <div>
      {/* Tab toggle */}
      <div className="flex border-b border-[#E5E2DC]">
        <button
          type="button"
          onClick={() => switchTab('signin')}
          className={`flex-1 py-3 text-[11px] font-sans tracking-[0.2em] uppercase transition-colors duration-300 ${
            tab === 'signin'
              ? 'border-b-2 border-[#1F1F1F] text-[#1F1F1F]'
              : 'text-[#8A8582] hover:text-[#1F1F1F]'
          }`}
        >
          {t('auth.signIn')}
        </button>
        <button
          type="button"
          onClick={() => switchTab('register')}
          className={`flex-1 py-3 text-[11px] font-sans tracking-[0.2em] uppercase transition-colors duration-300 ${
            tab === 'register'
              ? 'border-b-2 border-[#1F1F1F] text-[#1F1F1F]'
              : 'text-[#8A8582] hover:text-[#1F1F1F]'
          }`}
        >
          {t('auth.register')}
        </button>
      </div>

      {/* General error */}
      {errors.general && (
        <div className="mx-0 mt-5 border border-red-200 bg-red-50/50 px-4 py-3 font-serif text-xs text-red-600">
          {errors.general}
        </div>
      )}

      {/* Sign in form */}
      {tab === 'signin' && (
        <form onSubmit={handleSignIn} className="space-y-5 pt-6">
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.email')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
              </svg>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined, general: undefined })) }}
                placeholder={t('auth.emailPlaceholder')}
                autoComplete="email"
                className={inputCls(!!errors.email)}
              />
            </div>
            {errors.email && <p className="mt-1 font-serif text-xs text-red-500">{errors.email}</p>}
          </div>

          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.password')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined, general: undefined })) }}
                placeholder={t('auth.passwordPlaceholder')}
                autoComplete="current-password"
                className={inputWithEyeCls(!!errors.password)}
              />
              {eyeToggle}
            </div>
            {errors.password && <p className="mt-1 font-serif text-xs text-red-500">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1F1F1F] text-white py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>
      )}

      {/* Register form */}
      {tab === 'register' && (
        <form onSubmit={handleRegister} className="space-y-5 pt-6">
          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.fullName')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
              <input
                type="text"
                value={fullName}
                onChange={(e) => { setFullName(e.target.value); setErrors((p) => ({ ...p, fullName: undefined })) }}
                placeholder={t('auth.yourFullName')}
                autoComplete="name"
                className={inputCls(!!errors.fullName)}
              />
            </div>
            {errors.fullName && <p className="mt-1 font-serif text-xs text-red-500">{errors.fullName}</p>}
          </div>

          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.email')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
              </svg>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined, general: undefined })) }}
                placeholder={t('auth.emailPlaceholder')}
                autoComplete="email"
                className={inputCls(!!errors.email)}
              />
            </div>
            {errors.email && <p className="mt-1 font-serif text-xs text-red-500">{errors.email}</p>}
          </div>

          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.password')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined, general: undefined })) }}
                placeholder={t('auth.minChars')}
                autoComplete="new-password"
                className={inputWithEyeCls(!!errors.password)}
              />
              {eyeToggle}
            </div>
            {errors.password && <p className="mt-1 font-serif text-xs text-red-500">{errors.password}</p>}
          </div>

          <div>
            <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('auth.confirmPassword')}</label>
            <div className="relative">
              <svg className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: undefined })) }}
                placeholder={t('auth.repeatPassword')}
                autoComplete="new-password"
                className={inputWithEyeCls(!!errors.confirmPassword)}
              />
            </div>
            {errors.confirmPassword && <p className="mt-1 font-serif text-xs text-red-500">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1F1F1F] text-white py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? t('auth.creatingAccount') : t('auth.register')}
          </button>
        </form>
      )}
    </div>
  )
}
