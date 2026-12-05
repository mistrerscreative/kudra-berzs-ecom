export interface PageSection {
  key: string
  label: string
  visible: boolean
  sort_order: number
  fields: Record<string, unknown>
}

export type PageSectionTranslations = Record<string, Record<string, unknown>>
export type PageTranslations = Record<string, PageSectionTranslations>

export interface PageRecord {
  id: string
  slug: string
  title: string
  route: string
  sections: PageSection[]
  translations: PageTranslations
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type PageRecordCreate = Omit<PageRecord, 'id' | 'created_at' | 'updated_at'>
export type PageRecordUpdate = Partial<PageRecordCreate>
