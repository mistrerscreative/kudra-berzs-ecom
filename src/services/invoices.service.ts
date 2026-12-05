import { db } from './supabaseClient'
import type { Invoice, InvoiceLineItem } from '../types/Invoice.types'
import type { Order } from '../types/Order.types'

interface InvoiceRow {
  id: string
  invoice_number: string
  client_id: string | null
  linked_type: string | null
  linked_id: string | null
  client_name: string
  client_email: string
  client_address: string
  client_reg_number: string
  seller_name: string
  seller_address: string
  seller_reg_number: string
  seller_bank: string
  seller_iban: string
  vat_percent: number
  status: string
  issue_date: string
  due_date: string | null
  notes: string
  lang: string
  created_at: string
  invoice_line_items?: LineItemRow[]
}

interface LineItemRow {
  id: string
  invoice_id: string
  description: string
  quantity: number
  unit_price: number
  sort_order: number
}

function rowToInvoice(row: InvoiceRow): Invoice {
  const items: InvoiceLineItem[] = (row.invoice_line_items ?? [])
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((li) => ({
      id: li.id,
      description: li.description,
      quantity: li.quantity,
      unit_price: li.unit_price,
    }))

  return {
    id: row.id,
    invoice_number: row.invoice_number,
    client_id: row.client_id ?? null,
    linked_type: (row.linked_type as Invoice['linked_type']) ?? null,
    linked_id: row.linked_id ?? null,
    client_name: row.client_name,
    client_email: row.client_email,
    client_address: row.client_address,
    client_reg_number: row.client_reg_number,
    seller_name: row.seller_name,
    seller_address: row.seller_address,
    seller_reg_number: row.seller_reg_number,
    seller_bank: row.seller_bank,
    seller_iban: row.seller_iban,
    items,
    vat_percent: row.vat_percent,
    status: row.status as Invoice['status'],
    issue_date: row.issue_date,
    due_date: row.due_date ?? null,
    notes: row.notes,
    lang: row.lang as Invoice['lang'],
    created_at: row.created_at,
  }
}

export async function getInvoiceByOrderNumber(orderNumber: string): Promise<Invoice | null> {
  const { data, error } = await db()
    .from('invoices')
    .select('*, invoice_line_items(*)')
    .ilike('notes', `%${orderNumber}%`)
    .limit(1)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return rowToInvoice(data as InvoiceRow)
}

export async function getInvoices(): Promise<Invoice[]> {
  const { data, error } = await db()
    .from('invoices')
    .select('*, invoice_line_items(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data as InvoiceRow[]).map(rowToInvoice)
}

export async function createInvoice(invoice: Omit<Invoice, 'id' | 'created_at'>): Promise<Invoice> {
  const { items, ...rest } = invoice

  const invoicePayload = {
    ...rest,
    due_date: rest.due_date || null,
  }

  const { data: invData, error: invError } = await db()
    .from('invoices')
    .insert(invoicePayload)
    .select()
    .single()
  if (invError) throw invError

  const invId = (invData as InvoiceRow).id

  if (items.length > 0) {
    const lineItems = items.map((li, i) => ({
      invoice_id: invId,
      description: li.description,
      quantity: li.quantity,
      unit_price: li.unit_price,
      sort_order: i,
    }))
    try {
      const { error: liError } = await db().from('invoice_line_items').insert(lineItems)
      if (liError) throw liError
    } catch (lineItemErr) {
      // Compensating cleanup: delete the orphaned invoice
      console.error(`[createInvoice] Line item insertion failed for invoice ${invId}. Cleaning up orphaned invoice.`, lineItemErr)
      const { error: cleanupErr } = await db().from('invoices').delete().eq('id', invId)
      if (cleanupErr) {
        console.error(`[createInvoice] Failed to clean up orphaned invoice ${invId}.`, cleanupErr)
      }
      throw lineItemErr
    }
  }

  // Re-fetch with line items
  const { data: full, error: fetchError } = await db()
    .from('invoices')
    .select('*, invoice_line_items(*)')
    .eq('id', invId)
    .single()
  if (fetchError) throw fetchError
  return rowToInvoice(full as InvoiceRow)
}

export async function updateInvoice(id: string, invoice: Omit<Invoice, 'id' | 'created_at'>): Promise<Invoice> {
  const { items, ...rest } = invoice

  const invoicePayload = {
    ...rest,
    due_date: rest.due_date || null,
  }

  const { error: invError } = await db()
    .from('invoices')
    .update(invoicePayload)
    .eq('id', id)
  if (invError) throw invError

  // Replace line items: delete old, insert new
  const { error: delError } = await db()
    .from('invoice_line_items')
    .delete()
    .eq('invoice_id', id)
  if (delError) throw delError

  if (items.length > 0) {
    const lineItems = items.map((li, i) => ({
      invoice_id: id,
      description: li.description,
      quantity: li.quantity,
      unit_price: li.unit_price,
      sort_order: i,
    }))
    try {
      const { error: liError } = await db().from('invoice_line_items').insert(lineItems)
      if (liError) throw liError
    } catch (lineItemErr) {
      console.error(`[updateInvoice] Failed to re-insert line items for invoice ${id} after deleting old ones. Invoice now has no line items.`, lineItemErr)
      throw lineItemErr
    }
  }

  const { data: full, error: fetchError } = await db()
    .from('invoices')
    .select('*, invoice_line_items(*)')
    .eq('id', id)
    .single()
  if (fetchError) throw fetchError
  return rowToInvoice(full as InvoiceRow)
}

export async function deleteInvoice(id: string): Promise<void> {
  // line_items cascade via FK
  const { error } = await db().from('invoices').delete().eq('id', id)
  if (error) throw error
}

export interface CompanySettings {
  name: string
  address: string
  reg_number: string
  bank: string
  iban: string
  vat_percent: number
}

let cachedSettings: CompanySettings | null = null

export async function getCompanySettings(): Promise<CompanySettings> {
  if (cachedSettings) return cachedSettings
  const { data, error } = await db()
    .from('company_settings')
    .select('*')
    .single()
  if (error) throw error
  cachedSettings = data as CompanySettings
  return cachedSettings
}

export function invalidateCompanySettingsCache() { cachedSettings = null }

/** Auto-create a draft invoice when an order is confirmed. */
export async function createInvoiceFromOrder(order: Order): Promise<Invoice> {
  // Fetch client info
  const { data: client, error: clientErr } = await db()
    .from('clients')
    .select('full_name, email, city, country')
    .eq('id', order.client_id)
    .single()
  if (clientErr) throw clientErr
  const cl = client as { full_name: string; email: string; city: string; country: string }

  // Fetch company/seller settings
  const company = await getCompanySettings()

  // Generate invoice number
  const { data: existing } = await db()
    .from('invoices')
    .select('invoice_number')
  const year = new Date().getFullYear()
  const yearInvoices = (existing ?? []).filter(
    (inv: { invoice_number: string }) => inv.invoice_number.includes(String(year))
  )
  const invoiceNumber = `INV-${year}-${String(yearInvoices.length + 1).padStart(3, '0')}`

  // Build line items from order pricing
  const items: { id: string; description: string; quantity: number; unit_price: number }[] = []

  if (order.quoted_price) {
    items.push({
      id: `li-${Date.now()}`,
      description: `Custom Chest — Order ${order.order_number}`,
      quantity: 1,
      unit_price: order.quoted_price,
    })
  }

  if (order.delivery_price) {
    items.push({
      id: `li-${Date.now() + 1}`,
      description: 'Delivery',
      quantity: 1,
      unit_price: order.delivery_price,
    })
  }

  const today = new Date().toISOString().slice(0, 10)
  const dueDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)

  return createInvoice({
    invoice_number: invoiceNumber,
    client_id: order.client_id,
    linked_type: 'order',
    linked_id: order.id,
    client_name: cl.full_name,
    client_email: cl.email,
    client_address: [cl.city, cl.country].filter(Boolean).join(', '),
    client_reg_number: '',
    seller_name: company.name,
    seller_address: company.address,
    seller_reg_number: company.reg_number,
    seller_bank: company.bank,
    seller_iban: company.iban,
    items,
    vat_percent: order.vat_percent,
    status: 'draft',
    issue_date: today,
    due_date: dueDate,
    notes: `Auto-generated from order ${order.order_number}`,
    lang: 'en',
  })
}
