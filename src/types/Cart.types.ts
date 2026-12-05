export interface CartItem {
  productId: string
  slug: string
  name: string
  image: string | null
  price: number
  quantity: number
}

export interface CartItemDB {
  id: string
  client_id: string
  product_id: string
  quantity: number
  created_at: string
}

export interface FavoriteDB {
  id: string
  client_id: string
  product_id: string
  created_at: string
}
