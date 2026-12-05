export type PurchaseMode = 'inquiry' | 'ecommerce'

export interface AppSetting {
  key: string
  value: unknown
  updated_at: string
}
