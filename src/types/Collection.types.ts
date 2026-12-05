export interface ProductCollection {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  is_published: boolean
  sort_order: number
  translations: Record<string, {
    name?: string
    description?: string
  }>
  created_at: string
  updated_at: string
}

export type ProductCollectionCreate = Omit<ProductCollection, 'id' | 'created_at' | 'updated_at'>

export type ProductCollectionUpdate = Partial<ProductCollectionCreate>
