export interface Product {
  id: string
  slug: string
  name: string
  collection: string | null
  material: string | null
  color: string | null
  price: number
  compare_at_price: number | null
  sku: string | null
  warehouse_location: string | null
  stock_status: 'in_stock' | 'out_of_stock' | 'preorder'
  description: string[]
  details: { label: string; value: string }[]
  images: string[]
  image_alt_texts: Record<string, string>
  related_slugs: string[]

  // SEO
  seo_title: string | null
  meta_description: string | null
  canonical_url: string | null
  og_image: string | null
  og_title: string | null
  og_description: string | null
  structured_data: Record<string, unknown> | null

  // Placement
  is_published: boolean
  featured: boolean
  sort_order: number
  placement: string | null

  // Pricing features
  discount_percent: number | null
  discount_start: string | null
  discount_end: string | null

  // Shipping
  weight_kg: number | null
  length_cm: number | null
  width_cm: number | null
  height_cm: number | null

  // Merchandising
  upsell_slugs: string[]
  cross_sell_slugs: string[]
  tags: string[]

  // Translations
  translations: Record<string, {
    name?: string
    description?: string[]
    details?: { label: string; value: string }[]
    seo_title?: string
    meta_description?: string
  }>

  created_at: string
  updated_at: string
}

export type ProductCreate = Omit<Product, 'id' | 'created_at' | 'updated_at'>

export type ProductUpdate = Partial<ProductCreate>

export interface ProductFilters {
  search: string
  collection: string
  material: string
  color: string
  stock_status: string
  status: 'all' | 'published' | 'draft'
  sortBy: keyof Product
  sortDir: 'asc' | 'desc'
}

export type StockStatus = Product['stock_status']
