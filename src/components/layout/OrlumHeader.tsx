import { useState } from 'react'

interface OrlumHeaderProps {
  activePage: 'auction' | 'account'
  isSignedIn: boolean
  userEmail?: string | null
  onSignOut?: () => void | Promise<void>
}

export function OrlumHeader({ activePage, isSignedIn, userEmail, onSignOut }: OrlumHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#fbf9f6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1260px] items-center justify-between px-5 sm:px-9">
          {/* Mobile burger button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center text-[#14110e] md:hidden"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4}>
              <line x1="3" y1="7" x2="21" y2="7" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="17" x2="21" y2="17" />
            </svg>
          </button>

          <a href="/kudra-landing.html" className="text-base font-light uppercase tracking-[0.34em] text-[#14110e]">
            ORLUM
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a href="/about.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">
              About
            </a>
            <a href="/collections.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">
              Collections
            </a>
            <a href="/passport.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">
              Passport
            </a>
            <a href="/gifts.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">
              Gifts
            </a>
            <a
              href="/auction"
              className={
                activePage === 'auction'
                  ? 'border-b border-[#c99252] pb-1 text-[11px] uppercase tracking-[0.22em] text-[#14110e]'
                  : 'text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]'
              }
            >
              Auction
            </a>
          </nav>

          {/* Right tools */}
          <div className="flex items-center gap-3">
            {isSignedIn && userEmail && (
              <span className="hidden text-[11px] tracking-wide text-stone-500 lg:inline">{userEmail}</span>
            )}

            {/* Desktop human account icon */}
            <a
              href="/account"
              aria-label={isSignedIn ? 'My Account' : 'Sign In / Register'}
              title={isSignedIn ? 'My Account' : 'Sign In / Register'}
              className={`relative hidden h-[38px] w-[38px] items-center justify-center rounded-full border transition-colors md:inline-flex ${
                activePage === 'account'
                  ? 'border-[#14110e] bg-[#14110e] text-white'
                  : 'border-stone-300 text-[#14110e] hover:border-[#14110e]'
              }`}
            >
              <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
              {isSignedIn && (
                <span
                  className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ${
                    activePage === 'account' ? 'bg-[#c99252]' : 'bg-[#14110e]'
                  }`}
                />
              )}
            </a>

            {isSignedIn && onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className="hidden border border-stone-300 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-stone-700 transition-colors hover:border-[#14110e] hover:text-[#14110e] md:inline-flex"
              >
                Sign Out
              </button>
            ) : !isSignedIn && activePage !== 'account' ? (
              <a
                href="/account"
                className="hidden border border-[#14110e] px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#14110e] transition-colors hover:bg-[#14110e] hover:text-white md:inline-flex"
              >
                Sign In / Register
              </a>
            ) : null}

            {/* Mobile right spacer to balance burger icon */}
            <a
              href="/account"
              aria-label={isSignedIn ? 'My Account' : 'Sign In / Register'}
              className="relative inline-flex h-10 w-10 items-center justify-center text-[#14110e] md:hidden"
            >
              <svg className="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
              {isSignedIn && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#14110e]" />}
            </a>
          </div>
        </div>
      </header>

      {/* Monochrome Black & White Mobile Menu Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[220] flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto bg-[#0a0a0a] px-6 pb-8 pt-5 text-white md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <a href="/kudra-landing.html" className="text-[15px] font-light uppercase tracking-[0.36em] text-white">
                ORLUM
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/25 text-white"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>

            <nav className="mt-4 flex flex-col divide-y divide-white/10">
              {[
                { label: 'Home', href: '/kudra-landing.html' },
                { label: 'About', href: '/about.html' },
                { label: 'Collections', href: '/collections.html' },
                { label: 'Passport', href: '/passport.html' },
                { label: 'Gifts', href: '/gifts.html' },
                { label: 'Limit Auction', href: '/auction', active: activePage === 'auction' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[54px] items-center justify-between text-[15px] font-light tracking-[0.16em] uppercase ${
                    item.active ? 'font-normal text-white' : 'text-white/80'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </a>
              ))}
            </nav>
          </div>

          <div className="space-y-3 pt-6">
            <a
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md border border-white/35 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
              {isSignedIn ? 'My Account' : 'Sign In / Register'}
            </a>

            {isSignedIn && onSignOut ? (
              <button
                type="button"
                onClick={async () => {
                  setMobileOpen(false)
                  await onSignOut()
                }}
                className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
              >
                Sign Out
              </button>
            ) : (
              <a
                href="/gifts.html#request-price"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-white px-5 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
              >
                Gift Packaging & Inquiry →
              </a>
            )}
          </div>
        </div>
      )}
    </>
  )
}
