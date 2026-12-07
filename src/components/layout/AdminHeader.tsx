import { useState, useRef, useEffect } from 'react'
import { useUIStore } from '../../stores/useUIStore'
import { AdminSearchBar } from '../admin/AdminSearchBar'
import { PersonalAccountModal } from '../admin/PersonalAccountModal'

export const AdminHeader = () => {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <>
      <header
        className={`fixed top-0 right-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/95 px-3 sm:px-6 backdrop-blur-md transition-[left] duration-300 ease-in-out left-0 ${
          sidebarOpen ? 'md:left-64' : 'md:left-0'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="rounded-lg p-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black"
            aria-label="Toggle sidebar"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-black md:hidden">
            ORLUM Admin
          </span>
        </div>

        <AdminSearchBar />

        {/* Right side: user menu */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white"
              aria-label="User menu"
            >
              <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </button>

            {/* Dropdown */}
            {dropdownOpen && (
              <div
                className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
                style={{ animation: 'slideDownMenu 0.15s ease-out' }}
              >
                <button
                  type="button"
                  onClick={() => { setAccountOpen(true); setDropdownOpen(false) }}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-zinc-800 transition-colors hover:bg-zinc-100 hover:text-black"
                >
                  <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                  Personal Account
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {accountOpen && <PersonalAccountModal onClose={() => setAccountOpen(false)} />}

      <style>{`@keyframes slideDownMenu{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </>
  )
}
