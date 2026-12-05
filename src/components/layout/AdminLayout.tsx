import { useEffect, useRef } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AdminSidebar } from './AdminSidebar'
import { AdminHeader } from './AdminHeader'
import { ToastContainer } from '../shared/Toast'
import { useAuthStore } from '../../stores/useAuthStore'
import { useRoleStore } from '../../stores/useRoleStore'
import { useUIStore } from '../../stores/useUIStore'
import { useNotificationStore } from '../../stores/useNotificationStore'
import type { PageKey } from '../../types/Roles.types'

const ROUTE_PAGE_MAP: Record<string, PageKey> = {
  orders: 'orders',
  clients: 'clients',
  inventory: 'inventory',
  roles: 'roles',
  invoices: 'invoices',
  viewings: 'viewings',
  items: 'items',
  purchases: 'purchases',
}

export const AdminLayout = () => {
  const { user, isLoading, initialize } = useAuthStore()
  const canVisit = useRoleStore((s) => s.canVisit)
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)
  const fetchCounts = useNotificationStore((s) => s.fetchCounts)
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/admin/login', { replace: true })
    }
  }, [isLoading, user, navigate])

  // Fetch notification badge counts on mount + navigation
  useEffect(() => {
    if (!isLoading && user) fetchCounts()
  }, [isLoading, user, location.pathname, fetchCounts])

  // Scroll admin main area to top on navigation
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [location.pathname])

  // Enforce role-based page access
  useEffect(() => {
    if (isLoading || !user) return
    const segments = location.pathname.replace('/admin/', '').replace('/admin', '').split('/')
    const pageSegment = segments[0] || ''
    const pageKey = ROUTE_PAGE_MAP[pageSegment]
    if (pageKey && !canVisit(pageKey)) {
      const fallback = Object.entries(ROUTE_PAGE_MAP).find(([, pk]) => canVisit(pk))
      navigate(fallback ? `/admin/${fallback[0]}` : '/admin/login', { replace: true })
    }
  }, [isLoading, user, location.pathname, canVisit, navigate])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm font-medium text-stone-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="flex h-screen overflow-hidden bg-stone-100/80">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader />
        <main ref={mainRef} className="flex-1 overflow-y-auto p-3 sm:p-6">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
