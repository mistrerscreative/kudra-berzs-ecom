import { db } from './supabaseClient'

export interface SearchResult {
  type: 'order' | 'client' | 'product'
  id: string
  title: string
  subtitle: string
  path: string
}

export async function globalSearch(query: string): Promise<SearchResult[]> {
  const q = `%${query}%`

  const [ordersRes, clientsRes, productsRes] = await Promise.all([
    db()
      .from('orders')
      .select('id, order_number, status, client:clients(full_name)')
      .ilike('order_number', q)
      .limit(5),
    db()
      .from('clients')
      .select('id, full_name, email')
      .or(`full_name.ilike.${q},email.ilike.${q}`)
      .limit(5),
    db()
      .from('products')
      .select('id, slug, name, collection')
      .ilike('name', q)
      .limit(5),
  ])

  const results: SearchResult[] = []

  for (const o of (ordersRes.data ?? []) as { id: string; order_number: string; status: string; client: { full_name: string } | null }[]) {
    results.push({
      type: 'order',
      id: o.id,
      title: o.order_number,
      subtitle: `${o.client?.full_name ?? 'No client'} · ${o.status.replace(/_/g, ' ')}`,
      path: `/admin/orders/${o.id}`,
    })
  }

  for (const c of (clientsRes.data ?? []) as { id: string; full_name: string; email: string }[]) {
    results.push({
      type: 'client',
      id: c.id,
      title: c.full_name,
      subtitle: c.email,
      path: `/admin/clients/${c.id}`,
    })
  }

  for (const p of (productsRes.data ?? []) as { id: string; slug: string; name: string; collection: string | null }[]) {
    results.push({
      type: 'product',
      id: p.id,
      title: p.name,
      subtitle: p.collection ?? 'No collection',
      path: '/admin/items',
    })
  }

  return results
}
