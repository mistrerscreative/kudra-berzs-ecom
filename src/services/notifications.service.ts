import { db } from './supabaseClient'

export interface NotificationCounts {
  orders: number
  purchases: number
  viewings: number
  invoices: number
}

export async function getNotificationCounts(): Promise<NotificationCounts> {
  const [ordersNew, ordersProblem, purchases, viewings, invoices] = await Promise.all([
    db()
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'new'),
    db()
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'problem'),
    db()
      .from('purchases')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    db()
      .from('private_viewings')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    db()
      .from('invoices')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'overdue'),
  ])

  return {
    orders: (ordersNew.count ?? 0) + (ordersProblem.count ?? 0),
    purchases: purchases.count ?? 0,
    viewings: viewings.count ?? 0,
    invoices: invoices.count ?? 0,
  }
}
