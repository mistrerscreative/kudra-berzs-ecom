export interface Language {
  id: string
  code: string
  api_code: string
  label: string
  flag: string
  locale: string
  is_default: boolean
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type LanguageCreate = Omit<Language, 'id' | 'created_at' | 'updated_at'>
export type LanguageUpdate = Partial<LanguageCreate>
