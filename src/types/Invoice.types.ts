export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
export type InvoiceLang = 'lv' | 'en'
export type InvoiceLinkedType = 'order' | 'purchase'

export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  unit_price: number // cents
}

export interface Invoice {
  id: string
  invoice_number: string  // e.g. "INV-2025-001"
  // Linked entity
  client_id: string | null
  linked_type: InvoiceLinkedType | null
  linked_id: string | null
  // Client
  client_name: string
  client_email: string
  client_address: string
  client_reg_number: string // company reg or personal ID
  // Seller (pre-filled from company settings)
  seller_name: string
  seller_address: string
  seller_reg_number: string
  seller_bank: string
  seller_iban: string
  // Items
  items: InvoiceLineItem[]
  // Financial
  vat_percent: number      // e.g. 21 for 21%
  // Meta
  status: InvoiceStatus
  issue_date: string       // ISO
  due_date: string | null   // ISO or null if not set
  notes: string
  lang: InvoiceLang
  created_at: string
}

export interface InvoiceFilters {
  status: string
  client_name: string
  client_id: string
  linked_type: string
  dateFrom: string
  dateTo: string
}
