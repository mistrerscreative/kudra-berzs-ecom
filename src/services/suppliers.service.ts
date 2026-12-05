import { db } from './supabaseClient'
import type { Supplier } from '../types/Inventory.types'

// DB row has flat manager fields; app type uses nested manager object
interface SupplierRow {
  id: string
  company_name: string
  website: string
  country: string
  address: string
  phone: string
  manager_name: string
  manager_contact: string
  discount: string
  payment_terms: string
  min_order_value: number | null
  delivery_time: string
  shipping_from: string
  incoterms: string
  items_offered: string[]
  agreement: string
  notes: string
  status: 'active' | 'inactive' | 'blacklisted'
  date_added: string
  last_order_date: string | null
}

function rowToSupplier(row: SupplierRow): Supplier {
  return {
    id: row.id,
    company_name: row.company_name,
    website: row.website,
    country: row.country,
    address: row.address,
    phone: row.phone,
    manager: row.manager_name ? { name: row.manager_name, contact: row.manager_contact } : null,
    discount: row.discount,
    payment_terms: row.payment_terms,
    min_order_value: row.min_order_value,
    delivery_time: row.delivery_time,
    shipping_from: row.shipping_from,
    incoterms: row.incoterms,
    items_offered: row.items_offered,
    agreement: row.agreement,
    notes: row.notes,
    status: row.status,
    date_added: row.date_added,
    last_order_date: row.last_order_date ?? '',
  }
}

function supplierToRow(s: Omit<Supplier, 'id' | 'date_added'>): Omit<SupplierRow, 'id' | 'date_added'> {
  return {
    company_name: s.company_name,
    website: s.website,
    country: s.country,
    address: s.address,
    phone: s.phone,
    manager_name: s.manager?.name ?? '',
    manager_contact: s.manager?.contact ?? '',
    discount: s.discount,
    payment_terms: s.payment_terms,
    min_order_value: s.min_order_value,
    delivery_time: s.delivery_time,
    shipping_from: s.shipping_from,
    incoterms: s.incoterms,
    items_offered: s.items_offered,
    agreement: s.agreement,
    notes: s.notes,
    status: s.status,
    last_order_date: s.last_order_date || null,
  }
}

export async function getSuppliers(): Promise<Supplier[]> {
  const { data, error } = await db()
    .from('suppliers')
    .select('*')
    .order('date_added', { ascending: false })
  if (error) throw error
  return (data as SupplierRow[]).map(rowToSupplier)
}

export async function createSupplier(supplier: Omit<Supplier, 'id' | 'date_added'>): Promise<Supplier> {
  const { data, error } = await db()
    .from('suppliers')
    .insert(supplierToRow(supplier))
    .select()
    .single()
  if (error) throw error
  return rowToSupplier(data as SupplierRow)
}

export async function updateSupplier(id: string, supplier: Partial<Omit<Supplier, 'id' | 'date_added'>>): Promise<Supplier> {
  const row: Partial<Omit<SupplierRow, 'id' | 'date_added'>> = {}
  if (supplier.company_name !== undefined) row.company_name = supplier.company_name
  if (supplier.website !== undefined) row.website = supplier.website
  if (supplier.country !== undefined) row.country = supplier.country
  if (supplier.address !== undefined) row.address = supplier.address
  if (supplier.phone !== undefined) row.phone = supplier.phone
  if (supplier.manager !== undefined) {
    row.manager_name = supplier.manager?.name ?? ''
    row.manager_contact = supplier.manager?.contact ?? ''
  }
  if (supplier.discount !== undefined) row.discount = supplier.discount
  if (supplier.payment_terms !== undefined) row.payment_terms = supplier.payment_terms
  if (supplier.min_order_value !== undefined) row.min_order_value = supplier.min_order_value
  if (supplier.delivery_time !== undefined) row.delivery_time = supplier.delivery_time
  if (supplier.shipping_from !== undefined) row.shipping_from = supplier.shipping_from
  if (supplier.incoterms !== undefined) row.incoterms = supplier.incoterms
  if (supplier.items_offered !== undefined) row.items_offered = supplier.items_offered
  if (supplier.agreement !== undefined) row.agreement = supplier.agreement
  if (supplier.notes !== undefined) row.notes = supplier.notes
  if (supplier.status !== undefined) row.status = supplier.status
  if (supplier.last_order_date !== undefined) row.last_order_date = supplier.last_order_date || null

  const { data, error } = await db()
    .from('suppliers')
    .update(row)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return rowToSupplier(data as SupplierRow)
}

export async function deleteSupplier(id: string): Promise<void> {
  const { error } = await db().from('suppliers').delete().eq('id', id)
  if (error) throw error
}
