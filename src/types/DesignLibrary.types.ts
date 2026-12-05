export type CollectionStatus = 'active' | 'featured' | 'archived'

export interface DesignCollection {
  id: string
  client_id: string
  library_key: string
  name: string
  story: string | null
  status: CollectionStatus
  is_public: boolean
  cover_image_index: number
  prompt_used: string | null
  selections: Record<string, string | null> | null
  sort_order: number
  created_at: string
  updated_at: string
  // joined relations
  images?: DesignImage[]
  client?: { full_name: string | null; email: string | null }
}

export interface DesignImage {
  id: string
  collection_id: string
  image_url: string
  file_name: string
  sort_order: number
  created_at: string
}

export interface DesignLibraryFilters {
  clientId: string | 'all'
  status: CollectionStatus | 'all'
  search: string
  dateFrom: string | null
  dateTo: string | null
  sortBy: 'created_at' | 'name' | 'sort_order'
  sortDir: 'asc' | 'desc'
}
