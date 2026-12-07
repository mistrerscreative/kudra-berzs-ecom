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
      className="fixed inset-y-0 left-0 z-40 flex h-[100dvh] flex-col overflow-hidden border-r border-zinc-800 bg-[#0a0a0a] text-white transition-all duration-300 ease-in-out max-md:shadow-2xl"
      style={{ width: sidebarOpen ? 256 : 0 }}
    >
      {/* ── Brand ─────────────────────────────────────────────────── */}
      <div className="flex h-14 shrink-0 items-center gap-3 overflow-hidden whitespace-nowrap px-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white text-[#0a0a0a]">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-[13px] font-semibold tracking-[0.22em] text-white">ORLUM</span>
          <a
            href="/"
            className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 transition-colors hover:text-white"
          >
            Atelier Admin · View Site ↗
          </a>
        </div>
      </div>

      <div className="mx-4 border-t border-zinc-800" />

      {/* ── Navigation with categories ──────────────────────────── */}
      <nav className="mt-2 flex-1 space-y-1 overflow-hidden overflow-y-auto px-3 pb-2">
        {/* Dashboard link */}
        <div className="pb-1">
          <Link
            to="/admin"
            onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150 ${
              location.pathname === '/admin'
                ? 'bg-white text-[#0a0a0a]'
                : 'text-zinc-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <IconDashboard
              className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                location.pathname === '/admin'
                  ? 'text-[#0a0a0a]'
                  : 'text-zinc-500 group-hover:text-white'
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
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                {category.label}
              </p>
              {visibleItems.map((item) => {
                const active = isActive(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
                    className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-white text-[#0a0a0a]'
                        : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <item.Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        active
                          ? 'text-[#0a0a0a]'
                          : 'text-zinc-500 group-hover:text-white'
                      }`}
                    />
                    <span className="overflow-hidden whitespace-nowrap flex-1">{item.label}</span>
                    {item.badgeKey && badgeCounts[item.badgeKey] > 0 && (
                      <span
                        className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                          active ? 'bg-[#0a0a0a] text-white' : 'bg-white text-[#0a0a0a]'
                        }`}
                      >
                        {badgeCounts[item.badgeKey]}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          )
        })}
      </nav>

      <div className="mx-4 border-t border-zinc-800" />

      {/* ── User Profile + Logout ─────────────────────────────────── */}
      <div className="overflow-hidden px-3 py-4">
        {user && (
          <Link
            to="/admin/my-account"
            onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false) }}
            className="mb-2 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2.5 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#0a0a0a]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-white">
                {user.name || user.email.split('@')[0]}
              </p>
              <p className="truncate text-[11px] text-zinc-400">{user.email}</p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={async () => { await logout(); navigate('/admin/login') }}
          className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <IconLogout className="h-[18px] w-[18px] shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
          <span className="overflow-hidden whitespace-nowrap">Log out</span>
        </button>
      </div>
    </aside>
  )
}
