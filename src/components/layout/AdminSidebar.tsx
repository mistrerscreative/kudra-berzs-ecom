import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUIStore } from '../../stores/useUIStore'
import { useRoleStore } from '../../stores/useRoleStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { useNotificationStore } from '../../stores/useNotificationStore'
import {
  IconOrders,
  IconClients,
  IconInventory,
  IconInvoices,
  IconRoles,
  IconViewings,
  IconPurchases,
  IconItems,
  IconAccount,
  IconLogout,
  IconDashboard,
  IconLibrary,
  IconCollections,
  IconBlog,
  IconReviews,
  IconPages,
  IconLanguages,
} from '../icons'
import type { PageKey } from '../../types/Roles.types'

// ── Nav structure with categories ─────────────────────────────────────────

type BadgeKey = 'orders' | 'purchases' | 'viewings' | 'invoices'

interface NavItem {
  label: string
  path: string
  pageKey?: PageKey
  badgeKey?: BadgeKey
  Icon: React.FC<{ className?: string }>
}

interface NavCategory {
  label: string
  items: NavItem[]
}

const navCategories: NavCategory[] = [
  {
    label: 'Customs',
    items: [
      { label: 'Orders',    path: '/admin/orders',     pageKey: 'orders',    badgeKey: 'orders',   Icon: IconOrders },
      { label: 'Inventory', path: '/admin/inventory',  pageKey: 'inventory', Icon: IconInventory },
      { label: 'Library',   path: '/admin/design-library', Icon: IconLibrary },
      { label: 'Invoices',  path: '/admin/invoices',   pageKey: 'invoices',  badgeKey: 'invoices', Icon: IconInvoices },
      { label: 'Showroom',  path: '/admin/viewings',   pageKey: 'viewings',  badgeKey: 'viewings', Icon: IconViewings },
    ],
  },
  {
    label: 'Store',
    items: [
      { label: 'Items',         path: '/admin/items',       pageKey: 'items',     Icon: IconItems },
      { label: 'Limit Auction', path: '/admin/auctions',    Icon: IconInvoices },
      { label: 'Collections',   path: '/admin/collections', Icon: IconCollections },
      { label: 'Clients',   path: '/admin/clients',    pageKey: 'clients',   Icon: IconClients },
      { label: 'Purchases',   path: '/admin/purchases',   pageKey: 'purchases', badgeKey: 'purchases', Icon: IconPurchases },
      { label: 'Blog',        path: '/admin/blog',        Icon: IconBlog },
      { label: 'Reviews',    path: '/admin/reviews',     Icon: IconReviews },
    ],
  },
  {
    label: 'Settings',
    items: [
      { label: 'Pages',      path: '/admin/pages',       Icon: IconPages },
      { label: 'Languages', path: '/admin/languages',   Icon: IconLanguages },
      { label: 'Roles',     path: '/admin/roles',       pageKey: 'roles', Icon: IconRoles },
      { label: 'My Account', path: '/admin/my-account', Icon: IconAccount },
    ],
  },
]

// ── Sidebar Component ────────────────────────────────────────────────────────

export const AdminSidebar = () => {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen)
  const location = useLocation()
  const navigate = useNavigate()
  const canVisit = useRoleStore((state) => state.canVisit)
  const logout = useAuthStore((state) => state.logout)
  const user = useAuthStore((state) => state.user)
  const badgeCounts = useNotificationStore((state) => state.counts)

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin'
    return location.pathname.startsWith(path)
  }

  const initials = user
    ? `${(user.name || '')[0] ?? ''}${(user.surname || '')[0] ?? ''}`.toUpperCase() || user.email[0].toUpperCase()
    : '?'

  return (
    <aside
      className={`flex h-screen flex-col overflow-hidden border-r border-amber-900/20 bg-gradient-to-b from-amber-950 via-amber-950 to-amber-900 transition-all duration-300 ease-in-out max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:shadow-2xl`}
      style={{ width: sidebarOpen ? 256 : 0 }}
    >
      {/* ── Brand ─────────────────────────────────────────────────── */}
      <div className="flex h-16 shrink-0 items-center gap-3 overflow-hidden whitespace-nowrap px-6">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-700/40">
          <svg className="h-4.5 w-4.5 text-amber-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-[14px] font-bold tracking-tight text-amber-50">ORLUM</span>
          <a
            href="/"
            className="text-[10px] font-medium uppercase tracking-widest text-amber-400/75 hover:text-amber-200"
          >
            Atelier Admin · View Site ↗
          </a>
        </div>
      </div>

      <div className="mx-5 border-t border-amber-800/40" />

      {/* ── Navigation with categories ──────────────────────────── */}
      <nav className="mt-2 flex-1 space-y-1 overflow-hidden overflow-y-auto px-3 pb-2">
        {/* Dashboard link */}
        <div className="pb-1">
          <Link
            to="/admin"
            onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200 ${
              location.pathname === '/admin'
                ? 'bg-amber-800/50 text-amber-50 shadow-sm shadow-amber-900/30'
                : 'text-amber-300/70 hover:bg-amber-800/25 hover:text-amber-100'
            }`}
          >
            <div
              className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full transition-all duration-300 ${
                location.pathname === '/admin' ? 'scale-y-100 bg-amber-400' : 'scale-y-0 bg-transparent'
              }`}
            />
            <IconDashboard
              className={`h-[18px] w-[18px] shrink-0 transition-all duration-200 ${
                location.pathname === '/admin'
                  ? 'text-amber-300'
                  : 'text-amber-500/60 group-hover:text-amber-300/80'
              }`}
            />
            <span className="overflow-hidden whitespace-nowrap">Dashboard</span>
          </Link>
        </div>

        {navCategories.map((category) => {
          const visibleItems = category.items.filter(
            (item) => !item.pageKey || canVisit(item.pageKey),
          )
          if (visibleItems.length === 0) return null

          return (
            <div key={category.label} className="pt-3 first:pt-1">
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-amber-500/50">
                {category.label}
              </p>
              {visibleItems.map((item) => {
                const active = isActive(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200 ${
                      active
                        ? 'bg-amber-800/50 text-amber-50 shadow-sm shadow-amber-900/30'
                        : 'text-amber-300/70 hover:bg-amber-800/25 hover:text-amber-100'
                    }`}
                  >
                    <div
                      className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full transition-all duration-300 ${
                        active ? 'scale-y-100 bg-amber-400' : 'scale-y-0 bg-transparent'
                      }`}
                    />
                    <item.Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-all duration-200 ${
                        active
                          ? 'text-amber-300'
                          : 'text-amber-500/60 group-hover:text-amber-300/80'
                      }`}
                    />
                    <span className="overflow-hidden whitespace-nowrap flex-1">{item.label}</span>
                    {item.badgeKey && badgeCounts[item.badgeKey] > 0 && (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                        {badgeCounts[item.badgeKey]}
                      </span>
                    )}
                    {active && (
                      <div className="absolute inset-0 -z-10 rounded-xl bg-amber-600/10 blur-sm" />
                    )}
                  </Link>
                )
              })}
            </div>
          )
        })}
      </nav>

      <div className="mx-5 border-t border-amber-800/40" />

      {/* ── User Profile + Logout ─────────────────────────────────── */}
      <div className="overflow-hidden px-3 py-4">
        {user && (
          <Link
            to="/admin/my-account"
            onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
            className="mb-3 flex items-center gap-3 rounded-xl bg-amber-800/20 px-3 py-2.5 transition-colors hover:bg-amber-800/35"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-700/50 text-xs font-bold text-amber-200">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-amber-100">
                {user.name || user.email.split('@')[0]}
              </p>
              <p className="truncate text-[11px] text-amber-400/50">{user.email}</p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={async () => { await logout(); navigate('/admin/login') }}
          className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-amber-400/60 transition-all duration-200 hover:bg-red-900/20 hover:text-red-300"
        >
          <IconLogout className="h-[18px] w-[18px] shrink-0 transition-all duration-200 group-hover:text-red-400" />
          <span className="overflow-hidden whitespace-nowrap">Log out</span>
        </button>
      </div>
    </aside>
  )
}
