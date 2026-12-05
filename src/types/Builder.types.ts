export type WoodType = 'ash' | 'oak' | 'birch'
export type ProcessingType = 'partial-3d' | 'full-3d'
export type ExteriorFinishType = 'lacquer' | 'oil' | 'decorative-print'
export type InteriorType = 'alcantara'
export type PersonalizationType = 'metal-engraving' | 'leather-engraving' | 'none'
export type PackagingType = 'standard' | 'premium'

export interface BuilderSelections {
  wood: WoodType | null
  processing: ProcessingType | null
  exteriorFinish: ExteriorFinishType | null
  interior: InteriorType | null
  personalization: PersonalizationType | null
  packaging: PackagingType | null
  carvingNote: string
  printNote: string
  engravingNote: string
  packagingNote: string
  specialRequests: string
  customMaterialNote: string
  contact: ContactInfo
  /** @deprecated v1 compat */ style: string | null
  /** @deprecated v1 compat */ color: string | null
  /** @deprecated v1 compat */ hardware: string | null
  /** @deprecated v1 compat */ decoration: string | null
}

export interface ContactInfo {
  name: string
  phone: string
  email: string
  country: string
}

export interface BuilderOption {
  value: string
  label: string
  description?: string
  preview?: string
  /** Secondary color for gradient wood textures */
  previewAlt?: string
  /** SVG icon key for decoration options */
  icon?: 'minimal' | 'carved' | 'metal' | 'ornamental' | 'custom'
}

export type BuilderStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export const STEP_LABELS: Record<BuilderStep, string> = {
  1: 'Material',
  2: 'Processing',
  3: 'Exterior',
  4: 'Interior',
  5: 'Personalization',
  6: 'Packaging',
  7: 'Visualization',
  8: 'Finalization',
}

export const WOOD_OPTIONS: BuilderOption[] = [
  { value: 'ash', label: 'Ash', description: 'Light texture, modern appearance', preview: '#d2b48c', previewAlt: '#bfa07a' },
  { value: 'oak', label: 'Oak', description: 'Premium, solid, classic feel', preview: '#c4a35a', previewAlt: '#a8893e' },
  { value: 'birch', label: 'Birch', description: 'Lighter, clean and minimalistic', preview: '#e8d5b7', previewAlt: '#d4c0a0' },
]

export const PROCESSING_OPTIONS: BuilderOption[] = [
  { value: 'partial-3d', label: 'Partial 3D Carving', description: 'Decorative accents and details', icon: 'carved' },
  { value: 'full-3d', label: 'Full 3D Carving', description: 'Complex artistic design across the entire surface', icon: 'ornamental' },
]

export const EXTERIOR_FINISH_OPTIONS: BuilderOption[] = [
  { value: 'lacquer', label: 'Lacquer', description: 'Glossy, protective, premium shine', preview: '#f5e6c8' },
  { value: 'oil', label: 'Oil', description: 'Natural matte finish, enhances wood texture', preview: '#d4a574' },
  { value: 'decorative-print', label: 'Decorative Print', description: 'Unique visual design', icon: 'ornamental' },
]

export const INTERIOR_OPTIONS: BuilderOption[] = [
  { value: 'alcantara', label: 'Alcantara', description: 'Soft, premium material that protects contents', preview: '#2c2c2c' },
]

export const PERSONALIZATION_OPTIONS: BuilderOption[] = [
  { value: 'metal-engraving', label: 'Metal Engraving', description: 'Logos, initials, branding', icon: 'metal' },
  { value: 'leather-engraving', label: 'Leather Engraving', description: 'Warmer, luxury appearance', icon: 'carved' },
  { value: 'none', label: 'No Engraving', description: 'Keep it clean and simple', icon: 'minimal' },
]

export const PACKAGING_OPTIONS: BuilderOption[] = [
  { value: 'standard', label: 'Standard', description: 'Functional packaging' },
  { value: 'premium', label: 'Premium', description: 'Gift-ready, enhanced presentation' },
]

/** @deprecated Legacy aliases for v1 ChestBuilder compatibility */
export const STYLE_OPTIONS: BuilderOption[] = PROCESSING_OPTIONS
export const COLOR_OPTIONS: BuilderOption[] = EXTERIOR_FINISH_OPTIONS
export const HARDWARE_OPTIONS: BuilderOption[] = PERSONALIZATION_OPTIONS
export const DECORATION_OPTIONS: BuilderOption[] = PACKAGING_OPTIONS
