export type AiModelKey = 'imagen-ultra' | 'nano-banana-2' | 'nano-banana-pro'

export interface AiModelConfig {
  type: 'imagen' | 'gemini'
  id: string
  name: string
}

export interface GenerationResult {
  images: string[]
  prompt: string
}

export type LampMountType = 'ceiling' | 'wall' | 'table'

export type LampBulbStyle =
  | 'st64-amber'
  | 'g95-smoked'
  | 't45-tubular'
  | 'g125-spiral'
  | 'none'

export type LampStudioAngle = 'hero' | 'three-quarter' | 'detail' | 'profile'

export type LampBackgroundStyle = 'white' | 'cutout'

export interface LampPhotoPipelineRequest {
  imageBase64: string
  mimeType: string
  heroReferenceBase64?: string
  heroReferenceMimeType?: string
  angle: LampStudioAngle
  mount: LampMountType
  bulbStyle: LampBulbStyle
  bulbCount: number
  ledLengthCm: number
  cordLengthCm: number
  backgroundStyle: LampBackgroundStyle
  customNotes?: string
  modelKey?: AiModelKey
}

export interface GeneratedLampAngle {
  angle: LampStudioAngle
  label: string
  dataUrl: string
}
