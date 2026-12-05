import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getDashboardData, type DashboardData } from '../../services/dashboard.service'
import { formatPrice, formatDateTime, formatStatusLabel } from '../../utils/formatters'
import { Skeleton } from '../../components/shared/Skeleton'

// ── Section A: Action Required ───────────────────────────────────────────────

const ALERT_CONFIG: {
  key: keyof DashboardData['alerts']
  label: string
  color: string
  link: string
  icon: string
}[] = [
  { key: 'problemOrders', label: 'problem orders', color: 'bg-red-100 text-red-700 border-red-200', link: '/admin/orders', icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126Z' },
  { key: 'newOrders', label: 'new orders', color: 'bg-blue-100 text-blue-700 border-blue-200', link: '/admin/orders', icon: 'M12 4.5v15m7.5-7.5h-15' },
  { key: 'awaitingPrice', label: 'awaiting price', color: 'bg-amber-100 text-amber-700 border-amber-200', link: '/admin/orders', icon: 'M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
  { key: 'pendingPurchases', label: 'pending purchases', color: 'bg-orange-100 text-orange-700 border-orange-200', link: '/admin/purchases', icon: 'M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z' },
  { key: 'pendingViewings', label: 'pending showroom', color: 'bg-purple-100 text-purple-700 border-purple-200', link: '/admin/viewings', icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5' },
  { key: 'overdueInvoices', label: 'overdue invoices', color: 'bg-red-100 text-red-700 border-red-200', link: '/admin/invoices', icon: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
  { key: 'unpaidInvoices', label: 'unpaid invoices', color: 'bg-amber-100 text-amber-700 border-amber-200', link: '/admin/invoices', icon: 'M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z' },
]

function AlertBanner({ alerts }: { alerts: DashboardData['alerts'] }) {
  const active = ALERT_CONFIG.filter((a) => alerts[a.key] > 0)

  if (active.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 px-5 py-3">
        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <span className="text-sm font-semibold text-green-700">All clear — nothing needs immediate attention</span>
      </div>
    )
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {active.map((a) => (
        <Link
          key={a.key}
          to={a.link}
          className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all hover:shadow-md ${a.color}`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d={a.icon} />
          </svg>
          <span>{alerts[a.key]} {a.label}</span>
        </Link>
      ))}
    </div>
  )
}

// ── Section B: KPI Cards ─────────────────────────────────────────────────────

function percentChange(current: number, previous: number): { value: number; isUp: boolean } | null {
  if (previous === 0 && current === 0) return null
  if (previous === 0) return { value: 100, isUp: true }
  const pct = Math.round(((current - previous) / previous) * 100)
  return { value: Math.abs(pct), isUp: pct >= 0 }
}

function KPICards({ kpis }: { kpis: DashboardData['kpis'] }) {
  const cards: {
    label: string
    value: string
    comparison: string
    change: { value: number; isUp: boolean } | null
    link: string
    icon: string
  }[] = [
    {
      label: 'Orders This Month',
      value: String(kpis.ordersThisMonth),
      comparison: `${kpis.ordersLastMonth} last month`,
      change: percentChange(kpis.ordersThisMonth, kpis.ordersLastMonth),
      link: '/admin/orders',
      icon: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15a2.25 2.25 0 0 1 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z',
    },
    {
      label: 'Turnover This Month',
      value: formatPrice(kpis.turnoverThisMonth),
      comparison: `${formatPrice(kpis.turnoverLastMonth)} last month`,
      change: percentChange(kpis.turnoverThisMonth, kpis.turnoverLastMonth),
      link: '/admin/invoices',
      icon: 'M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    },
    {
      label: 'Active Clients',
      value: String(kpis.activeClients),
      comparison: `${kpis.newLeadsThisMonth} new leads this month`,
      change: null,
      link: '/admin/clients',
      icon: 'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z',
    },
    {
      label: 'Inventory Value',
      value: formatPrice(kpis.inventoryValue),
      comparison: `${kpis.inventoryItemCount} items tracked`,
      change: null,
      link: '/admin/inventory',
      icon: 'm20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.label}
          to={card.link}
          className="group rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-amber-200 hover:shadow-md"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">{card.label}</span>
            <svg className="h-5 w-5 text-stone-300 group-hover:text-amber-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d={card.icon} />
            </svg>
          </div>
          <p className="text-2xl font-bold text-stone-900">{card.value}</p>
          <div className="mt-1.5 flex items-center gap-1.5">
            {card.change && (
              <span className={`flex items-center gap-0.5 text-xs font-semibold ${card.change.isUp ? 'text-green-600' : 'text-red-500'}`}>
                <svg className={`h-3 w-3 ${card.change.isUp ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                </svg>
                {card.change.value}%
              </span>
            )}
            <span className="text-xs text-stone-400">{card.comparison}</span>
          </div>
        </Link>
      ))}
    </div>
  )
}

// ── Section C: Order Pipeline ────────────────────────────────────────────────

const PIPELINE_STAGES = [
  'new', 'awaiting_price', 'price_sent', 'order_confirmed',
  'awaiting_payment', 'in_production', 'awaiting_shipping', 'shipped', 'received',
]

const STAGE_COLORS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800 border-blue-200',
  awaiting_price: 'bg-amber-100 text-amber-800 border-amber-200',
  price_sent: 'bg-orange-100 text-orange-800 border-orange-200',
  order_confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  awaiting_payment: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  in_production: 'bg-purple-100 text-purple-800 border-purple-200',
  awaiting_shipping: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  received: 'bg-teal-100 text-teal-800 border-teal-200',
  problem: 'bg-red-100 text-red-800 border-red-200',
}

function OrderPipeline({ pipeline }: { pipeline: Record<string, number> }) {
  const problemCount = pipeline['problem'] ?? 0

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Order Pipeline</h2>
        {problemCount > 0 && (
          <Link to="/admin/orders" className="flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-200 transition-colors">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126Z" />
            </svg>
            {problemCount} problem
          </Link>
        )}
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
        {PIPELINE_STAGES.map((stage, i) => {
          const count = pipeline[stage] ?? 0
          const color = count > 0 ? STAGE_COLORS[stage] : 'bg-stone-50 text-stone-400 border-stone-200'
          return (
            <div key={stage} className="flex shrink-0 items-center">
              <Link
                to="/admin/orders"
                className={`flex flex-col items-center rounded-xl border px-3 py-2.5 min-w-[90px] transition-all hover:shadow-sm ${color}`}
              >
                <span className="text-lg font-bold">{count}</span>
                <span className="text-[10px] font-medium leading-tight text-center">{formatStatusLabel(stage)}</span>
              </Link>
              {i < PIPELINE_STAGES.length - 1 && (
                <svg className="mx-0.5 h-4 w-4 shrink-0 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Section D: Invoicing ─────────────────────────────────────────────────────

function RevenueSection({ summary }: { summary: DashboardData['invoiceSummary'] }) {
  const maxAmount = Math.max(summary.totalInvoiced, 1)
  const bars: { label: string; amount: number; color: string }[] = [
    { label: 'Paid', amount: summary.paidAmount, color: 'bg-green-500' },
    { label: 'Outstanding', amount: summary.outstandingAmount, color: 'bg-amber-500' },
    { label: 'Overdue', amount: summary.overdueAmount, color: 'bg-red-500' },
  ]

  const statusColors: Record<string, string> = {
    draft: 'bg-stone-100 text-stone-600',
    sent: 'bg-amber-100 text-amber-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-stone-100 text-stone-400',
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Revenue bars */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-stone-500">Invoiced</h2>
        <p className="mb-4 text-2xl font-bold text-stone-900">{formatPrice(summary.totalInvoiced)}</p>
        <div className="space-y-3">
          {bars.map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-stone-600">{bar.label}</span>
                <span className="font-semibold text-stone-800">{formatPrice(bar.amount)}</span>
              </div>
              <div className="h-2 rounded-full bg-stone-100">
                <div
                  className={`h-2 rounded-full transition-all ${bar.color}`}
                  style={{ width: `${Math.max((bar.amount / maxAmount) * 100, 0.5)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invoice status counts */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Invoice Status</h2>
          <Link to="/admin/invoices" className="text-xs font-semibold text-amber-600 hover:text-amber-700">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Object.entries(summary.countByStatus).map(([status, count]) => (
            <div key={status} className={`rounded-xl px-3 py-2.5 ${statusColors[status] ?? 'bg-stone-100 text-stone-600'}`}>
              <p className="text-lg font-bold">{count}</p>
              <p className="text-xs font-medium capitalize">{status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Section E: Activity + Showroom ───────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return formatDateTime(dateStr)
}

function ActivityAndShowroom({ activity, viewings }: { activity: DashboardData['recentActivity']; viewings: DashboardData['upcomingViewings'] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Activity */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Recent Activity</h2>
          <Link to="/admin/roles" className="text-xs font-semibold text-amber-600 hover:text-amber-700">View all</Link>
        </div>
        {activity.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-400">No recent activity</p>
        ) : (
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
            {activity.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[10px] font-bold text-stone-500">
                  {(entry.changed_by_name || '??').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-stone-700 leading-snug">
                    <span className="font-semibold">{entry.changed_by_name || 'System'}</span>
                    {' '}{entry.field.replace(/_/g, ' ')}
                    {entry.target_user_name && <> on <span className="font-medium">{entry.target_user_name}</span></>}
                  </p>
                  <p className="text-[10px] text-stone-400">{timeAgo(entry.changed_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Showroom */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Upcoming Showroom</h2>
          <Link to="/admin/viewings" className="text-xs font-semibold text-amber-600 hover:text-amber-700">View all</Link>
        </div>
        {viewings.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-400">No upcoming bookings</p>
        ) : (
          <div className="space-y-2.5">
            {viewings.map((v) => (
              <div key={v.id} className="flex items-center gap-3 rounded-xl border border-stone-100 bg-stone-50 px-3.5 py-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 truncate">{v.full_name}</p>
                  <p className="text-xs text-stone-400">{v.preferred_date} · {v.guest_count} guest{v.guest_count > 1 ? 's' : ''}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${v.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Section F: Quick Insights ────────────────────────────────────────────────

function QuickInsights({ data }: { data: DashboardData }) {
  const { clientSources, lowStockItems, outOfStockCount, supplierStats } = data
  const totalClients = Object.values(clientSources).reduce((a, b) => a + b, 0) || 1

  const sourceColors: Record<string, string> = {
    google: 'bg-blue-500',
    instagram: 'bg-pink-500',
    referral: 'bg-green-500',
    other: 'bg-stone-400',
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Client Sources */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-stone-500">Client Sources</h2>
        <div className="space-y-3">
          {Object.entries(clientSources)
            .sort(([, a], [, b]) => b - a)
            .map(([source, count]) => (
              <div key={source}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-600 capitalize">{source}</span>
                  <span className="font-semibold text-stone-800">{count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-stone-100">
                  <div
                    className={`h-1.5 rounded-full ${sourceColors[source] ?? 'bg-stone-400'}`}
                    style={{ width: `${(count / totalClients) * 100}%` }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Low Stock */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Low Stock</h2>
          <Link to="/admin/inventory" className="text-xs font-semibold text-amber-600 hover:text-amber-700">View all</Link>
        </div>
        {outOfStockCount > 0 && (
          <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {outOfStockCount} item{outOfStockCount > 1 ? 's' : ''} out of stock
          </div>
        )}
        {lowStockItems.length === 0 && outOfStockCount === 0 ? (
          <p className="py-4 text-center text-sm text-stone-400">Stock levels healthy</p>
        ) : (
          <div className="space-y-2">
            {lowStockItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border border-stone-100 px-3 py-2">
                <span className="text-sm text-stone-700 truncate">{item.item}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${item.quantity <= 2 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                  {item.quantity} left
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Suppliers */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-stone-500">Suppliers</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-green-50 px-3 py-3 text-center">
            <p className="text-lg font-bold text-green-700">{supplierStats.active}</p>
            <p className="text-xs font-medium text-green-600">Active</p>
          </div>
          <div className="rounded-xl bg-stone-50 px-3 py-3 text-center">
            <p className="text-lg font-bold text-stone-600">{supplierStats.inactive}</p>
            <p className="text-xs font-medium text-stone-400">Inactive</p>
          </div>
        </div>
        <div className="mt-3 rounded-lg bg-stone-50 px-3 py-2 text-center">
          <p className="text-xs text-stone-400">Total suppliers</p>
          <p className="text-lg font-bold text-stone-700">{supplierStats.total}</p>
        </div>
      </div>
    </div>
  )
}

// ── Section G: Time-Based Tracking ───────────────────────────────────────────

function TimeTracking({ data }: { data: DashboardData }) {
  const { pipelineVelocity, avgOrderToDeliveryDays, staleOrders, avgDaysToPayment, overdueInvoiceAging } = data

  const velocityEntries = PIPELINE_STAGES
    .filter((s) => s !== 'received' && pipelineVelocity[s] !== undefined)
    .map((s) => ({ status: s, days: pipelineVelocity[s] }))

  const maxVelocity = Math.max(...velocityEntries.map((e) => e.days), 1)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Pipeline Velocity */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-stone-500">Pipeline Velocity</h2>
        {avgOrderToDeliveryDays !== null && (
          <p className="mb-4 text-xs text-stone-400">
            Avg order-to-delivery: <span className="font-bold text-stone-700">{avgOrderToDeliveryDays} days</span>
          </p>
        )}
        {velocityEntries.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-400">No status history data yet</p>
        ) : (
          <div className="space-y-2.5">
            {velocityEntries.map((entry) => {
              const isBottleneck = entry.days === maxVelocity && velocityEntries.length > 1
              return (
                <div key={entry.status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-600">{formatStatusLabel(entry.status)}</span>
                    <span className={`font-semibold ${isBottleneck ? 'text-red-600' : 'text-stone-800'}`}>
                      {entry.days}d avg
                      {isBottleneck && ' — bottleneck'}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-100">
                    <div
                      className={`h-1.5 rounded-full transition-all ${isBottleneck ? 'bg-red-500' : 'bg-amber-500'}`}
                      style={{ width: `${(entry.days / maxVelocity) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Stale Orders + Payment Timing */}
      <div className="space-y-4">
        {/* Stale Orders */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Stale Orders</h2>
            {staleOrders.length > 0 && (
              <Link to="/admin/orders" className="text-xs font-semibold text-amber-600 hover:text-amber-700">View all</Link>
            )}
          </div>
          {staleOrders.length === 0 ? (
            <p className="py-3 text-center text-xs text-green-600 font-medium">No stale orders — all moving</p>
          ) : (
            <div className="space-y-2">
              {staleOrders.map((o) => (
                <Link
                  key={o.order_id}
                  to={`/admin/orders/${o.order_id}`}
                  className="flex items-center justify-between rounded-lg border border-stone-100 px-3 py-2 hover:border-amber-200 hover:bg-amber-50/30 transition-colors"
                >
                  <div>
                    <span className="text-sm font-medium text-stone-800">{o.order_number}</span>
                    <span className="ml-2 text-[10px] text-stone-400">{formatStatusLabel(o.current_status)}</span>
                  </div>
                  <span className={`text-xs font-bold ${o.days_stuck > 14 ? 'text-red-600' : 'text-amber-600'}`}>
                    {o.days_stuck}d stuck
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Payment Timing + Overdue */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-stone-500">Payment Timing</h2>
          {avgDaysToPayment !== null && (
            <div className="mb-3 rounded-lg bg-stone-50 px-3 py-2">
              <p className="text-xs text-stone-400">Avg days to payment</p>
              <p className="text-lg font-bold text-stone-800">{avgDaysToPayment} days</p>
            </div>
          )}
          {overdueInvoiceAging.length > 0 && (
            <>
              <p className="mb-2 text-xs font-semibold text-red-600 uppercase tracking-wide">Overdue</p>
              <div className="space-y-2">
                {overdueInvoiceAging.map((inv) => (
                  <Link
                    key={inv.id}
                    to="/admin/invoices"
                    className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/40 px-3 py-2 hover:bg-red-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-stone-800 truncate">{inv.invoice_number}</p>
                      <p className="text-[10px] text-stone-400 truncate">{inv.client_name}</p>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="text-xs font-bold text-red-600">{inv.days_overdue}d overdue</p>
                      <p className="text-[10px] font-medium text-stone-500">{formatPrice(inv.amount)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
          {avgDaysToPayment === null && overdueInvoiceAging.length === 0 && (
            <p className="py-3 text-center text-xs text-stone-400">No payment data yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard Page ──────────────────────────────────────────────────────

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const result = await getDashboardData()
        if (!cancelled) setData(result)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load dashboard')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  if (error) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => { setError(null); setLoading(true); getDashboardData().then(setData).catch(() => setError('Failed to load')).finally(() => setLoading(false)) }}
            className="mt-2 text-xs font-semibold text-amber-600 hover:text-amber-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (loading || !data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-24" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-stone-800 sm:text-2xl">Dashboard</h1>

      {/* Warnings from partial failures */}
      {data.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-start gap-2">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126Z" />
            </svg>
            <div>
              <p className="text-xs font-semibold text-amber-800">Some data could not be loaded</p>
              <ul className="mt-1 space-y-0.5">
                {data.warnings.map((w) => (
                  <li key={w} className="text-xs text-amber-700">{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* A: Alerts */}
      <AlertBanner alerts={data.alerts} />

      {/* B: KPIs */}
      <KPICards kpis={data.kpis} />

      {/* C: Pipeline */}
      <OrderPipeline pipeline={data.orderPipeline} />

      {/* D: Revenue */}
      <RevenueSection summary={data.invoiceSummary} />

      {/* E: Activity + Showroom */}
      <ActivityAndShowroom activity={data.recentActivity} viewings={data.upcomingViewings} />

      {/* F: Insights */}
      <QuickInsights data={data} />

      {/* G: Time Tracking */}
      <TimeTracking data={data} />
    </div>
  )
}
