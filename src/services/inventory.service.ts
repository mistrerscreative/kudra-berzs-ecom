import { db } from './supabaseClient'
import type { InventoryItem } from '../types/Inventory.types'
import type { Supplier } from '../types/Inventory.types'

// DB row uses supplier_id FK; app type uses supplier string (name)
interface InventoryRow {
  id: string
  item: string
  quantity: number
  position: string
  weight: string
  length: string
  color: string
  form: string
  supplier_id: string | null
  price_per_unit: number
  date_added: string
  suppliers?: { company_name: string } | null
}

function rowToItem(row: InventoryRow): InventoryItem {
  return {
    id: row.id,
    item: row.item,
    quantity: row.quantity,
    position: row.position,
    weight: row.weight,
    length: row.length,
    color: row.color,
    form: row.form,
    supplier: row.suppliers?.company_name ?? '',
    price_per_unit: row.price_per_unit,
    date_added: row.date_added,
  }
}

export interface InventoryItemWithSupplierId extends InventoryItem {
  supplier_id: string | null
}

export async function getInventoryItems(): Promise<InventoryItemWithSupplierId[]> {
  const { data, error } = await db()
    .from('inventory_items')
    .select('*, suppliers(company_name)')
    .order('date_added', { ascending: false })
  if (error) throw error
  return (data as InventoryRow[]).map((row) => ({
    ...rowToItem(row),
    supplier_id: row.supplier_id,
  }))
}

/** Find supplier by name or create a minimal one. Returns the supplier ID. */
export async function findOrCreateSupplier(companyName: string): Promise<{ id: string; created: boolean; supplier: Supplier }> {
  const trimmed = companyName.trim()
  if (!trimmed) throw new Error('Supplier name is required')

  // Check if supplier already exists (case-insensitive)
  const { data: existing, error: findErr } = await db()
    .from('suppliers')
    .select('*')
    .ilike('company_name', trimmed)
    .limit(1)
    .maybeSingle()
  if (findErr) throw findErr

  if (existing) {
    const s = existing as { id: string; company_name: string; website: string; country: string; address: string; phone: string; manager_name: string; manager_contact: string; discount: string; payment_terms: string; min_order_value: number | null; delivery_time: string; shipping_from: string; incoterms: string; items_offered: string[]; agreement: string; notes: string; status: 'active' | 'inactive' | 'blacklisted'; date_added: string; last_order_date: string | null }
    return {
      id: s.id,
      created: false,
      supplier: {
        id: s.id, company_name: s.company_name, website: s.website, country: s.country,
        address: s.address, phone: s.phone,
        manager: s.manager_name ? { name: s.manager_name, contact: s.manager_contact } : null,
        discount: s.discount, payment_terms: s.payment_terms, min_order_value: s.min_order_value,
        delivery_time: s.delivery_time, shipping_from: s.shipping_from, incoterms: s.incoterms,
        items_offered: s.items_offered, agreement: s.agreement, notes: s.notes,
        status: s.status, date_added: s.date_added, last_order_date: s.last_order_date ?? '',
      },
    }
  }

  // Create minimal supplier
  const { data: created, error: createErr } = await db()
    .from('suppliers')
    .insert({ company_name: trimmed })
    .select('*')
    .single()
  if (createErr) throw createErr

  const c = created as { id: string; company_name: string; website: string; country: string; address: string; phone: string; manager_name: string; manager_contact: string; discount: string; payment_terms: string; min_order_value: number | null; delivery_time: string; shipping_from: string; incoterms: string; items_offered: string[]; agreement: string; notes: string; status: 'active' | 'inactive' | 'blacklisted'; date_added: string; last_order_date: string | null }
  return {
    id: c.id,
    created: true,
    supplier: {
      id: c.id, company_name: c.company_name, website: c.website, country: c.country,
      address: c.address, phone: c.phone,
      manager: c.manager_name ? { name: c.manager_name, contact: c.manager_contact } : null,
      discount: c.discount, payment_terms: c.payment_terms, min_order_value: c.min_order_value,
      delivery_time: c.delivery_time, shipping_from: c.shipping_from, incoterms: c.incoterms,
      items_offered: c.items_offered, agreement: c.agreement, notes: c.notes,
      status: c.status, date_added: c.date_added, last_order_date: c.last_order_date ?? '',
    },
  }
}

export async function createInventoryItem(
  item: Omit<InventoryItem, 'id' | 'date_added'> & { supplier_id?: string | null }
): Promise<InventoryItemWithSupplierId> {
  const { supplier: _supplier, ...rest } = item
  const payload = { ...rest }
  const { data, error } = await db()
    .from('inventory_items')
    .insert(payload)
    .select('*, suppliers(company_name)')
    .single()
  if (error) throw error
  const row = data as InventoryRow
  return { ...rowToItem(row), supplier_id: row.supplier_id }
}

export async function updateInventoryItem(
  id: string,
  updates: Partial<Omit<InventoryItem, 'id' | 'date_added'>> & { supplier_id?: string | null }
): Promise<InventoryItemWithSupplierId> {
  const { supplier: _supplier, ...rest } = updates
  const { data, error } = await db()
    .from('inventory_items')
    .update(rest)
    .eq('id', id)
    .select('*, suppliers(company_name)')
    .single()
  if (error) throw error
  const row = data as InventoryRow
  return { ...rowToItem(row), supplier_id: row.supplier_id }
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const { error } = await db().from('inventory_items').delete().eq('id', id)
  if (error) throw error
}

// ── Action Log ────────────────────────────────────────────────

export interface InventoryActionLogEntry {
  id: string
  item_id: string | null
  item_name: string
  action: 'create' | 'update' | 'delete'
  changed_by: string | null
  changed_by_name: string | null
  field: string | null
  from_value: string | null
  to_value: string | null
  created_at: string
}

export async function getInventoryActionLog(): Promise<InventoryActionLogEntry[]> {
  const { data, error } = await db()
    .from('inventory_action_log')
    .select('*, profiles(name, surname)')
    .order('created_at', { ascending: false })
  if (error) throw error

  return (data ?? []).map((row: Record<string, unknown>) => {
    const profile = row.profiles as { name: string; surname: string } | null
    return {
      id: row.id as string,
      item_id: row.item_id as string | null,
      item_name: row.item_name as string,
      action: row.action as 'create' | 'update' | 'delete',
      changed_by: row.changed_by as string | null,
      changed_by_name: profile ? `${profile.name} ${profile.surname}`.trim() : null,
      field: row.field as string | null,
      from_value: row.from_value as string | null,
      to_value: row.to_value as string | null,
      created_at: row.created_at as string,
    }
  })
}

export async function logInventoryAction(
  itemId: string | null,
  itemName: string,
  action: 'create' | 'update' | 'delete',
  changedBy?: string,
  field?: string,
  fromValue?: string,
  toValue?: string
): Promise<void> {
  const { error } = await db().from('inventory_action_log').insert({
    item_id: itemId,
    item_name: itemName,
    action,
    changed_by: changedBy ?? null,
    field: field ?? null,
    from_value: fromValue ?? null,
    to_value: toValue ?? null,
  })
  if (error) throw error
}
