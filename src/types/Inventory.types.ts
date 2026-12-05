export interface InventoryItem {
  id: string
  item: string
  quantity: number
  position: string
  weight: string
  length: string
  color: string
  form: string
  date_added: string
  supplier: string
  price_per_unit: number // in cents
}

export interface InventoryFilters {
  item: string
  color: string
  form: string
  supplier: string
  position: string
  dateFrom: string
  dateTo: string
  priceMin: string
  priceMax: string
  quantityMin: string
  quantityMax: string
}

export interface OrderListItem {
  id: string
  item: string
  quantity: number
  position: string
  weight: string
  length: string
  color: string
  form: string
  date_added: string
  comments: string
}

export interface OrderListFilters {
  item: string
  color: string
  form: string
  position: string
  comments: string
  dateFrom: string
  dateTo: string
  quantityMin: string
  quantityMax: string
}

export interface SupplierManager {
  name: string
  contact: string
}

export interface Supplier {
  id: string
  // Identity
  company_name: string
  website: string
  country: string
  address: string
  phone: string
  // Manager contact
  manager: SupplierManager | null
  // Commercial
  discount: string
  payment_terms: string
  min_order_value: number | null // in cents
  // Logistics
  delivery_time: string
  shipping_from: string
  incoterms: string
  // Items offered
  items_offered: string[] // list of product categories / items this supplier provides
  // Agreement / Notes
  agreement: string
  notes: string
  status: 'active' | 'inactive' | 'blacklisted'
  // Meta
  date_added: string
  last_order_date: string
}

export interface SupplierFilters {
  company_name: string
  country: string
  status: string
  delivery_time: string
  payment_terms: string
  dateFrom: string
  dateTo: string
}
