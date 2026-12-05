import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AccountModal } from '../account/AccountModal'
import { useAuthStore } from '../../stores/useAuthStore'

// ── Header ─────────────────────────────────────────────────────────────────

interface HeaderProps {
  onDesignClick?: () => void
}

export const Header = ({ onDesignClick }: HeaderProps) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  const isCustomer = useAuthStore((s) => s.isCustomer)

  const scrollToSection = (id: string) => {
    setMobileOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-4px); }
        }
      `}</style>

      <header className="fixed top-0 left-0 z-50 w-full border-b border-stone-200/50 bg-white/90 px-6 py-4 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="text-xl font-bold text-stone-900">
            Sundun
          </Link>

          <div className="hidden items-center gap-8 sm:flex">
            <button onClick={onDesignClick} className="text-sm text-stone-600 transition-colors hover:text-stone-900">
              Builder
            </button>
            <button onClick={() => scrollToSection('story')} className="text-sm text-stone-600 transition-colors hover:text-stone-900">
              Our Story
            </button>
            <button onClick={() => scrollToSection('faq')} className="text-sm text-stone-600 transition-colors hover:text-stone-900">
              FAQ
            </button>
            <button
              onClick={onDesignClick}
              className="rounded-lg bg-amber-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-800"
            >
              Start Designing
            </button>

            {/* User / Account icon */}
            <button
              type="button"
              onClick={() => setShowAccount(true)}
              title={isCustomer ? 'My Account' : 'Sign in'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                isCustomer
                  ? 'border-amber-500 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-500 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600'
              }`}
            >
              <svg className="h-4.5 w-4.5" style={{ height: '1.1rem', width: '1.1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-3 sm:hidden">
            {/* Mobile user icon */}
            <button
              type="button"
              onClick={() => setShowAccount(true)}
              title={isCustomer ? 'My Account' : 'Sign in'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                isCustomer
                  ? 'border-amber-500 bg-amber-50 text-amber-700'
                  : 'border-stone-200 bg-white text-stone-500 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600'
              }`}
            >
              <svg style={{ height: '1.1rem', width: '1.1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6 text-stone-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="mt-4 flex flex-col gap-4 border-t border-stone-200 pt-4 sm:hidden">
            <button onClick={onDesignClick} className="text-left text-sm text-stone-600">
              Builder
            </button>
            <button onClick={() => scrollToSection('story')} className="text-left text-sm text-stone-600">
              Our Story
            </button>
            <button onClick={() => scrollToSection('faq')} className="text-left text-sm text-stone-600">
              FAQ
            </button>
            <button
              onClick={onDesignClick}
              className="rounded-lg bg-amber-700 px-5 py-2 text-sm font-semibold text-white"
            >
              Start Designing
            </button>
          </div>
        )}
      </header>

      <AccountModal isOpen={showAccount} onClose={() => setShowAccount(false)} />
    </>
  )
}
