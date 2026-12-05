import { db } from './supabaseClient'
import { getRoleActivityLog, type RoleActivityLogEntry } from './roles.service'

// ── Types ────────────────────────────────────────────────────────────────────

export interface DashboardAlerts {
  newOrders: number
  problemOrders: number
  awaitingPrice: number
  pendingPurchases: number
  pendingViewings: number
  overdueInvoices: number
  unpaidInvoices: number
}

export interface DashboardKPIs {
  ordersThisMonth: number
  ordersLastMonth: number
  turnoverThisMonth: number
  turnoverLastMonth: number
  activeClients: number
  newLeadsThisMonth: number
  inventoryValue: number
  inventoryItemCount: number
}

export interface InvoiceSummary {
  totalInvoiced: number
  paidAmount: number
  outstandingAmount: number
  overdueAmount: number
  countByStatus: Record<string, number>
}

export interface UpcomingViewing {
  id: string
  full_name: string
  preferred_date: string
  guest_count: number
  status: string
}

export interface StaleOrder {
  order_id: string
  order_number: string
  current_status: string
  days_stuck: number
}

export interface OverdueInvoice {
  id: string
  invoice_number: string
  client_name: string
  days_overdue: number
  amount: number
}

export interface DashboardData {
  alerts: DashboardAlerts
  kpis: DashboardKPIs
  orderPipeline: Record<string, number>
  invoiceSummary: InvoiceSummary
  recentActivity: RoleActivityLogEntry[]
  upcomingViewings: UpcomingViewing[]
  clientSources: Record<string, number>
  lowStockItems: Array<{ id: string; item: string; quantity: number }>
  outOfStockCount: number
  supplierStats: { active: number; inactive: number; total: number }
  pipelineVelocity: Record<string, number>
  avgOrderToDeliveryDays: number | null
  staleOrders: StaleOrder[]
  avgDaysToPayment: number | null
  overdueInvoiceAging: OverdueInvoice[]
  warnings: string[]
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function monthStart(offset = 0): string {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + offset, 1).toISOString()
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a: string, b: string): number {
  return Math.max(0, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000))
}

function settled<T>(result: PromiseSettledResult<T>, fallback: T, warnings: string[], label: string): T {
  if (result.status === 'fulfilled') return result.value
  warnings.push(`Could not load ${label}`)
  return fallback
}

// ── Section Functions ────────────────────────────────────────────────────────

async function fetchAlerts(): Promise<DashboardAlerts> {
  const [newOrders, problemOrders, awaitingPrice, pendingPurchases, pendingViewings, overdueInvoices, unpaidInvoices] =
    await Promise.all([
      db().from('orders').select('*', { count: 'exact', head: true }).eq('status', 'new'),
      db().from('orders').select('*', { count: 'exact', head: true }).eq('status', 'problem'),
      db().from('orders').select('*', { count: 'exact', head: true }).eq('status', 'awaiting_price'),
      db().from('purchases').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      db().from('private_viewings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      db().from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'overdue'),
      db().from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'sent'),
    ])

  return {
    newOrders: newOrders.count ?? 0,
    problemOrders: problemOrders.count ?? 0,
    awaitingPrice: awaitingPrice.count ?? 0,
    pendingPurchases: pendingPurchases.count ?? 0,
    pendingViewings: pendingViewings.count ?? 0,
    overdueInvoices: overdueInvoices.count ?? 0,
    unpaidInvoices: unpaidInvoices.count ?? 0,
  }
}

async function fetchKPIs(): Promise<DashboardKPIs> {
  const thisMonth = monthStart(0)
  const lastMonth = monthStart(-1)

  const [ordersThisMonth, ordersLastMonth, turnoverThisMonthRes, turnoverLastMonthRes, activeClients, newLeads, inventoryRes] =
    await Promise.all([
      db().from('orders').select('*', { count: 'exact', head: true }).gte('created_at', thisMonth),
      db().from('orders').select('*', { count: 'exact', head: true }).gte('created_at', lastMonth).lt('created_at', thisMonth),
      db().from('orders').select('quoted_price').gte('created_at', thisMonth).not('quoted_price', 'is', null),
      db().from('orders').select('quoted_price').gte('created_at', lastMonth).lt('created_at', thisMonth).not('quoted_price', 'is', null),
      db().from('clients').select('*', { count: 'exact', head: true }).eq('status', 'client'),
      db().from('clients').select('*', { count: 'exact', head: true }).eq('status', 'lead').gte('created_at', thisMonth),
      db().from('inventory_items').select('price_per_unit, quantity'),
    ])

  const turnoverThisMonth = (turnoverThisMonthRes.data ?? []).reduce(
    (sum: number, r: { quoted_price: number | null }) => sum + (r.quoted_price ?? 0), 0,
  )
  const turnoverLastMonth = (turnoverLastMonthRes.data ?? []).reduce(
    (sum: number, r: { quoted_price: number | null }) => sum + (r.quoted_price ?? 0), 0,
  )
  const inventoryRows = inventoryRes.data ?? []
  const inventoryValue = inventoryRows.reduce(
    (sum: number, r: { price_per_unit: number; quantity: number }) => sum + r.price_per_unit * r.quantity, 0,
  )

  return {
    ordersThisMonth: ordersThisMonth.count ?? 0,
    ordersLastMonth: ordersLastMonth.count ?? 0,
    turnoverThisMonth,
    turnoverLastMonth,
    activeClients: activeClients.count ?? 0,
    newLeadsThisMonth: newLeads.count ?? 0,
    inventoryValue,
    inventoryItemCount: inventoryRows.length,
  }
}

async function fetchPipeline(): Promise<Record<string, number>> {
  const { data } = await db().from('orders').select('status')
  const pipeline: Record<string, number> = {}
  for (const row of (data ?? []) as { status: string }[]) {
    pipeline[row.status] = (pipeline[row.status] ?? 0) + 1
  }
  return pipeline
}

async function fetchInvoiceSummary(): Promise<{ summary: InvoiceSummary; invoiceTotals: Map<string, number> }> {
  const [invoicesRes, lineItemsRes] = await Promise.all([
    db().from('invoices').select('id, status').neq('status', 'cancelled'),
    db().from('invoice_line_items').select('invoice_id, quantity, unit_price'),
  ])

  const invoiceRows = (invoicesRes.data ?? []) as { id: string; status: string }[]
  const lineItems = (lineItemsRes.data ?? []) as { invoice_id: string; quantity: number; unit_price: number }[]

  const invoiceTotals = new Map<string, number>()
  for (const li of lineItems) {
    invoiceTotals.set(li.invoice_id, (invoiceTotals.get(li.invoice_id) ?? 0) + li.quantity * li.unit_price)
  }

  const countByStatus: Record<string, number> = {}
  let totalInvoiced = 0
  let paidAmount = 0
  let outstandingAmount = 0
  let overdueAmount = 0

  for (const inv of invoiceRows) {
    const amount = invoiceTotals.get(inv.id) ?? 0
    totalInvoiced += amount
    countByStatus[inv.status] = (countByStatus[inv.status] ?? 0) + 1
    if (inv.status === 'paid') paidAmount += amount
    if (inv.status === 'sent') outstandingAmount += amount
    if (inv.status === 'overdue') overdueAmount += amount
  }

  return { summary: { totalInvoiced, paidAmount, outstandingAmount, overdueAmount, countByStatus }, invoiceTotals }
}

async function fetchActivity(): Promise<{ recentActivity: RoleActivityLogEntry[]; upcomingViewings: UpcomingViewing[] }> {
  const today = todayStr()
  const [activity, viewingsRes] = await Promise.all([
    getRoleActivityLog().then((entries) => entries.slice(0, 15)),
    db().from('private_viewings').select('id, full_name, preferred_date, guest_count, status')
      .in('status', ['pending', 'confirmed']).gte('preferred_date', today)
      .order('preferred_date', { ascending: true }).limit(5),
  ])

  return {
    recentActivity: activity as RoleActivityLogEntry[],
    upcomingViewings: (viewingsRes.data ?? []) as UpcomingViewing[],
  }
}

async function fetchInsights(): Promise<{
  clientSources: Record<string, number>
  lowStockItems: Array<{ id: string; item: string; quantity: number }>
  outOfStockCount: number
  supplierStats: { active: number; inactive: number; total: number }
}> {
  const [clientSourcesRes, lowStockRes, outOfStockRes, suppliersRes] = await Promise.all([
    db().from('clients').select('source'),
    db().from('inventory_items').select('id, item, quantity').gt('quantity', 0).lte('quantity', 5).order('quantity', { ascending: true }).limit(5),
    db().from('inventory_items').select('*', { count: 'exact', head: true }).eq('quantity', 0),
    db().from('suppliers').select('status'),
  ])

  const clientSources: Record<string, number> = {}
  for (const row of (clientSourcesRes.data ?? []) as { source: string }[]) {
    const src = row.source || 'other'
    clientSources[src] = (clientSources[src] ?? 0) + 1
  }

  const supplierRows = (suppliersRes.data ?? []) as { status: string }[]
  const supplierStats = { active: 0, inactive: 0, total: supplierRows.length }
  for (const s of supplierRows) {
    if (s.status === 'active') supplierStats.active++
    else supplierStats.inactive++
  }

  return {
    clientSources,
    lowStockItems: (lowStockRes.data ?? []) as { id: string; item: string; quantity: number }[],
    outOfStockCount: outOfStockRes.count ?? 0,
    supplierStats,
  }
}

async function fetchVelocity(invoiceTotals: Map<string, number>): Promise<{
  pipelineVelocity: Record<string, number>
  avgOrderToDeliveryDays: number | null
  staleOrders: StaleOrder[]
  avgDaysToPayment: number | null
  overdueInvoiceAging: OverdueInvoice[]
}> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000).toISOString()

  const [statusHistoryRes, paidInvoicesRes, overdueInvoicesRes, staleOrdersDataRes] = await Promise.all([
    db().from('order_status_history').select('order_id, from_status, to_status, created_at').order('created_at', { ascending: true }),
    db().from('invoices').select('issue_date, updated_at').eq('status', 'paid'),
    db().from('invoices').select('id, invoice_number, client_name, due_date, status').eq('status', 'overdue').order('due_date', { ascending: true }).limit(5),
    db().from('orders').select('id, order_number, status, updated_at').not('status', 'in', '("received","shipped","problem")').lt('updated_at', sevenDaysAgo).order('updated_at', { ascending: true }).limit(5),
  ])

  // Pipeline velocity
  const transitions = (statusHistoryRes.data ?? []) as {
    order_id: string; from_status: string; to_status: string; created_at: string
  }[]

  const byOrder = new Map<string, typeof transitions>()
  for (const t of transitions) {
    const arr = byOrder.get(t.order_id) ?? []
    arr.push(t)
    byOrder.set(t.order_id, arr)
  }

  const stageDurations: Record<string, number[]> = {}
  const orderTotalDays: number[] = []

  for (const [, orderTransitions] of byOrder) {
    let firstTime: string | null = null
    let lastTime: string | null = null

    for (let i = 0; i < orderTransitions.length; i++) {
      const current = orderTransitions[i]
      if (i === 0) firstTime = current.created_at
      lastTime = current.created_at

      if (i < orderTransitions.length - 1) {
        const next = orderTransitions[i + 1]
        const days = daysBetween(current.created_at, next.created_at)
        if (!stageDurations[current.to_status]) stageDurations[current.to_status] = []
        stageDurations[current.to_status].push(days)
      }
    }

    const lastTransition = orderTransitions[orderTransitions.length - 1]
    if (firstTime && lastTime && lastTransition?.to_status === 'received') {
      orderTotalDays.push(daysBetween(firstTime, lastTime))
    }
  }

  const pipelineVelocity: Record<string, number> = {}
  for (const [status, durations] of Object.entries(stageDurations)) {
    pipelineVelocity[status] = Math.round((durations.reduce((a, b) => a + b, 0) / durations.length) * 10) / 10
  }

  const avgOrderToDeliveryDays = orderTotalDays.length > 0
    ? Math.round((orderTotalDays.reduce((a, b) => a + b, 0) / orderTotalDays.length) * 10) / 10
    : null

  // Stale orders
  const staleOrders: StaleOrder[] = ((staleOrdersDataRes.data ?? []) as {
    id: string; order_number: string; status: string; updated_at: string
  }[]).map((o) => ({
    order_id: o.id,
    order_number: o.order_number,
    current_status: o.status,
    days_stuck: daysBetween(o.updated_at, new Date().toISOString()),
  }))

  // Avg days to payment
  const paidInvoices = (paidInvoicesRes.data ?? []) as { issue_date: string; updated_at: string }[]
  let avgDaysToPayment: number | null = null
  if (paidInvoices.length > 0) {
    const totalDays = paidInvoices.reduce((sum, inv) => sum + daysBetween(inv.issue_date, inv.updated_at), 0)
    avgDaysToPayment = Math.round((totalDays / paidInvoices.length) * 10) / 10
  }

  // Overdue aging
  const overdueInvoicesData = (overdueInvoicesRes.data ?? []) as {
    id: string; invoice_number: string; client_name: string; due_date: string
  }[]
  const overdueInvoiceAging: OverdueInvoice[] = overdueInvoicesData.map((inv) => ({
    id: inv.id,
    invoice_number: inv.invoice_number,
    client_name: inv.client_name,
    days_overdue: daysBetween(inv.due_date, new Date().toISOString()),
    amount: invoiceTotals.get(inv.id) ?? 0,
  }))

  return { pipelineVelocity, avgOrderToDeliveryDays, staleOrders, avgDaysToPayment, overdueInvoiceAging }
}

// ── Main fetch ───────────────────────────────────────────────────────────────

const DEFAULT_ALERTS: DashboardAlerts = { newOrders: 0, problemOrders: 0, awaitingPrice: 0, pendingPurchases: 0, pendingViewings: 0, overdueInvoices: 0, unpaidInvoices: 0 }
const DEFAULT_KPIS: DashboardKPIs = { ordersThisMonth: 0, ordersLastMonth: 0, turnoverThisMonth: 0, turnoverLastMonth: 0, activeClients: 0, newLeadsThisMonth: 0, inventoryValue: 0, inventoryItemCount: 0 }
const DEFAULT_INVOICE_SUMMARY: InvoiceSummary = { totalInvoiced: 0, paidAmount: 0, outstandingAmount: 0, overdueAmount: 0, countByStatus: {} }
const DEFAULT_INSIGHTS = { clientSources: {} as Record<string, number>, lowStockItems: [] as Array<{ id: string; item: string; quantity: number }>, outOfStockCount: 0, supplierStats: { active: 0, inactive: 0, total: 0 } }
const DEFAULT_VELOCITY = { pipelineVelocity: {} as Record<string, number>, avgOrderToDeliveryDays: null, staleOrders: [] as StaleOrder[], avgDaysToPayment: null, overdueInvoiceAging: [] as OverdueInvoice[] }

export async function getDashboardData(): Promise<DashboardData> {
  const warnings: string[] = []

  // Fetch invoice summary first (velocity needs invoiceTotals)
  const invoiceResult = await Promise.allSettled([fetchInvoiceSummary()])
  const invoiceData = settled(invoiceResult[0], { summary: DEFAULT_INVOICE_SUMMARY, invoiceTotals: new Map<string, number>() }, warnings, 'invoice data')

  // Fetch all other sections in parallel
  const results = await Promise.allSettled([
    fetchAlerts(),
    fetchKPIs(),
    fetchPipeline(),
    fetchActivity(),
    fetchInsights(),
    fetchVelocity(invoiceData.invoiceTotals),
  ])

  const alerts = settled(results[0], DEFAULT_ALERTS, warnings, 'alerts')
  const kpis = settled(results[1], DEFAULT_KPIS, warnings, 'KPIs')
  const orderPipeline = settled(results[2], {} as Record<string, number>, warnings, 'order pipeline')
  const activityData = settled(results[3], { recentActivity: [] as RoleActivityLogEntry[], upcomingViewings: [] as UpcomingViewing[] }, warnings, 'activity data')
  const insights = settled(results[4], DEFAULT_INSIGHTS, warnings, 'insights')
  const velocity = settled(results[5], DEFAULT_VELOCITY, warnings, 'time tracking')

  return {
    alerts,
    kpis,
    orderPipeline,
    invoiceSummary: invoiceData.summary,
    recentActivity: activityData.recentActivity,
    upcomingViewings: activityData.upcomingViewings,
    clientSources: insights.clientSources,
    lowStockItems: insights.lowStockItems,
    outOfStockCount: insights.outOfStockCount,
    supplierStats: insights.supplierStats,
    pipelineVelocity: velocity.pipelineVelocity,
    avgOrderToDeliveryDays: velocity.avgOrderToDeliveryDays,
    staleOrders: velocity.staleOrders,
    avgDaysToPayment: velocity.avgDaysToPayment,
    overdueInvoiceAging: velocity.overdueInvoiceAging,
    warnings,
  }
}
