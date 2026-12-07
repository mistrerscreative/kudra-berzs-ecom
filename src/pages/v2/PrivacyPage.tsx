import { useEffect } from 'react'

export const PrivacyPage = () => {
  useEffect(() => {
    window.location.replace('/#page-privacy')
  }, [])

  return (
    <div className="min-h-screen bg-[#110e0b] text-[#f7f3ec] flex items-center justify-center px-6">
      <p className="text-sm font-sans tracking-wide">
        Redirecting to{' '}
        <a href="/#page-privacy" className="underline text-[#c99252]">
          ORLUM Privacy Policy
        </a>
        …
      </p>
    </div>
  )
}
