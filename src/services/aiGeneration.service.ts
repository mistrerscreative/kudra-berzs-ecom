import type {
  AiModelKey,
  AiModelConfig,
  GenerationResult,
  LampBulbStyle,
  LampMountType,
  LampPhotoPipelineRequest,
  LampStudioAngle,
} from '../types/AiGeneration.types'
import { db } from './supabaseClient'

const GEMINI_API_KEYS = [
  import.meta.env.VITE_GEMINI_API_KEY_3 as string, // newest key, try first
  import.meta.env.VITE_GEMINI_API_KEY_2 as string, // unrestricted key
  import.meta.env.VITE_GEMINI_API_KEY_1 as string, // referrer-restricted fallback
].filter(Boolean)

let currentKeyIdx = 0

// Timeout wrapper for API calls (60s per image)
function withTimeout<T>(promise: Promise<T>, ms = 60000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Request timed out')), ms)),
  ])
}

export const AI_MODELS: Record<AiModelKey, AiModelConfig> = {
  'imagen-ultra': {
    type: 'imagen',
    id: 'imagen-4.0-ultra-generate-001',
    name: 'Imagen 4 Ultra',
  },
  'nano-banana-2': {
    type: 'gemini',
    id: 'gemini-3.1-flash-image-preview',
    name: 'Nano Banana 2',
  },
  'nano-banana-pro': {
    type: 'gemini',
    id: 'gemini-3-pro-image-preview',
    name: 'Nano Banana Pro',
  },
}

// ── Imagen API ──

async function callImagenAPI(prompt: string, modelId: string): Promise<string> {
  let lastErr: Error | null = null
  for (let k = 0; k < GEMINI_API_KEYS.length; k++) {
    const keyIdx = (currentKeyIdx + k) % GEMINI_API_KEYS.length
    const apiKey = GEMINI_API_KEYS[keyIdx]
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:predict?key=${apiKey}`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1, aspectRatio: '1:1' },
        }),
      })
      if (!response.ok) {
        const errData = await response.json().catch(() => ({})) as { error?: { message?: string } }
        lastErr = new Error(errData.error?.message || `HTTP ${response.status}`)
        continue
      }
      const data = await response.json() as {
        predictions?: { bytesBase64Encoded?: string; mimeType?: string }[]
      }
      const prediction = data.predictions?.[0]
      if (!prediction?.bytesBase64Encoded) {
        lastErr = new Error('No image in Imagen response')
        continue
      }
      currentKeyIdx = keyIdx
      return `data:${prediction.mimeType || 'image/png'};base64,${prediction.bytesBase64Encoded}`
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err))
    }
  }
  throw lastErr || new Error('Imagen API failed')
}

// ── Gemini API ──

async function callGeminiImageAPI(prompt: string, modelId: string): Promise<string> {
  let lastErr: Error | null = null
  for (let k = 0; k < GEMINI_API_KEYS.length; k++) {
    const keyIdx = (currentKeyIdx + k) % GEMINI_API_KEYS.length
    const apiKey = GEMINI_API_KEYS[keyIdx]
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Generate an image: ${prompt}` }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
        }),
      })
      if (!response.ok) {
        const errData = await response.json().catch(() => ({})) as { error?: { message?: string } }
        lastErr = new Error(errData.error?.message || `HTTP ${response.status}`)
        continue
      }
      const data = await response.json() as {
        candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[]
      }
      const parts = data.candidates?.[0]?.content?.parts ?? []
      for (const part of parts) {
        if (part.inlineData?.data) {
          currentKeyIdx = keyIdx
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`
        }
      }
      lastErr = new Error('No image in Gemini response')
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err))
    }
  }
  throw lastErr || new Error('Gemini API failed')
}

// ── Single image generation ──

async function generateSingleImage(prompt: string, variation: number, modelKey: AiModelKey): Promise<string> {
  const varPrompt = `${prompt} Variation ${variation}, unique angle and slightly different interpretation.`
  const model = AI_MODELS[modelKey]
  if (model.type === 'imagen') {
    return withTimeout(callImagenAPI(varPrompt, model.id))
  }
  return withTimeout(callGeminiImageAPI(varPrompt, model.id))
}

// ── Public: generate 4 images ──

export async function generateImages(prompt: string, modelKey: AiModelKey): Promise<GenerationResult> {
  const results = await Promise.allSettled(
    [1, 2, 3, 4].map((v) => generateSingleImage(prompt, v, modelKey))
  )
  const images: string[] = []
  for (const r of results) {
    if (r.status === 'fulfilled') images.push(r.value)
  }
  if (images.length === 0) {
    const firstError = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined
    throw new Error(firstError?.reason?.message || 'No images were generated. Please try again.')
  }
  return { images, prompt }
}

// ── Prompt builders ──

const BASE_PROMPT = `Professional product photography of a single handcrafted wooden storage chest. IMPORTANT DIMENSIONS — the chest must match these exact proportions: the front face is 500mm wide and 600mm tall (including short legs), and the body extends 1000mm deep from front to back, making it a long rectangular shape — approximately twice as deep as it is wide. It is NOT a cube, it is an elongated rectangular chest. The chest has short wooden legs (50-80mm). Shot from a front 3/4 angle showing the long side, studio lighting with soft shadows, clean neutral background. Photorealistic rendering, high detail, no text or watermarks.`

const CLOSING = `REMINDER: The chest proportions must be accurate — 500mm front width, 1000mm length (front to back), 600mm total height. The body is elongated, roughly 2:1 ratio of length to width. Show the long side in the 3/4 view.`

const WOOD_DESC: Record<string, string> = {
  ash: 'Made from solid ash wood — light creamy beige color with pronounced straight grain lines and occasional wave pattern. Smooth sanded finish with natural oil sheen.',
  oak: 'Made from solid oak wood — warm golden-brown color with strong cathedral grain pattern and visible medullary rays. Natural oil-wax finish highlighting the grain.',
  birch: 'Made from solid birch wood — pale creamy white color with fine, even grain and subtle figuring. Light and clean minimalistic appearance.',
}

const PROCESSING_DESC: Record<string, string> = {
  'partial-3d': 'Surface features partial 3D carving — decorative accents and detail elements carved into select panels, adding dimension while keeping some surfaces smooth.',
  'full-3d': 'Surface features full 3D carving — complex artistic design carved across the entire surface with deep relief, intricate patterns, and sculptural elements throughout.',
}

const EXTERIOR_DESC: Record<string, string> = {
  lacquer: 'Exterior finish: glossy lacquer coating providing a premium reflective shine, smooth protective layer enhancing wood color depth.',
  oil: 'Exterior finish: natural oil finish giving a warm matte appearance, enhancing wood texture and grain visibility with an organic feel.',
  'decorative-print': 'Exterior finish: unique decorative print applied to surfaces, featuring ornamental visual design patterns on the wood.',
}

const INTERIOR_DESC: Record<string, string> = {
  alcantara: 'Interior lined with premium Alcantara — soft, suede-like dark charcoal material protecting contents, luxury feel and appearance inside.',
}

const PERSONALIZATION_DESC: Record<string, string> = {
  'metal-engraving': 'Personalization: metal engraving plate on the chest — logos, initials, or branding etched into a polished metal plaque mounted on the front.',
  'leather-engraving': 'Personalization: leather engraving patch — warm luxury appearance with text or logo pressed into premium leather mounted on the chest.',
  none: 'No personalization engraving — clean and simple exterior without additional markings.',
}

const PACKAGING_DESC: Record<string, string> = {
  standard: 'Standard functional packaging for safe delivery.',
  premium: 'Premium gift-ready packaging with enhanced presentation, protective inner lining, and elegant outer box.',
}

export function buildPromptFromSelections(selections: {
  wood: string | null
  processing: string | null
  exteriorFinish: string | null
  interior: string | null
  personalization: string | null
  packaging: string | null
  carvingNote?: string
  printNote?: string
  engravingNote?: string
  packagingNote?: string
}): string {
  const parts = [BASE_PROMPT]
  if (selections.wood && WOOD_DESC[selections.wood]) parts.push(WOOD_DESC[selections.wood])
  if (selections.processing && PROCESSING_DESC[selections.processing]) {
    parts.push(PROCESSING_DESC[selections.processing])
    if (selections.carvingNote?.trim()) parts.push(`Customer carving request: ${selections.carvingNote.trim()}`)
  }
  if (selections.exteriorFinish && EXTERIOR_DESC[selections.exteriorFinish]) {
    parts.push(EXTERIOR_DESC[selections.exteriorFinish])
    if (selections.exteriorFinish === 'decorative-print' && selections.printNote?.trim()) parts.push(`Customer print design request: ${selections.printNote.trim()}`)
  }
  if (selections.interior && INTERIOR_DESC[selections.interior]) parts.push(INTERIOR_DESC[selections.interior])
  if (selections.personalization && PERSONALIZATION_DESC[selections.personalization]) {
    parts.push(PERSONALIZATION_DESC[selections.personalization])
    if (selections.personalization !== 'none' && selections.engravingNote?.trim()) parts.push(`Engraving details: ${selections.engravingNote.trim()}`)
  }
  parts.push(CLOSING)
  return parts.join(' ')
}

export function buildFreePrompt(userText: string): string {
  return `${BASE_PROMPT} Customer description: ${userText}. ${CLOSING}`
}

// ── Upload design image to Supabase Storage ──

function dataUriToBlob(dataUri: string): Blob {
  const [header, base64] = dataUri.split(',')
  const mime = header.match(/:(.*?);/)?.[1] || 'image/png'
  const bytes = atob(base64)
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

export async function uploadDesignImage(dataUri: string, orderNumber: string): Promise<string> {
  const blob = dataUriToBlob(dataUri)
  const ext = blob.type === 'image/jpeg' ? 'jpg' : 'png'
  const path = `${orderNumber}-${Date.now()}.${ext}`

  const { error } = await db().storage
    .from('design-images')
    .upload(path, blob, { contentType: blob.type, upsert: false })
  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = db().storage.from('design-images').getPublicUrl(path)
  return data.publicUrl
}

// ── Branch-to-Lamp Multimodal Nano Banana 2 Studio Pipeline ──

const LAMP_BULB_DESCRIPTIONS: Record<LampBulbStyle, string> = {
  'st64-amber':
    'hand-blown ST64 amber-tinted teardrop antique Edison filament bulbs (warm 2200K glowing spiral tungsten filament) in aged solid brass sockets',
  'g95-smoked':
    'hand-blown G95 oversized smoked-glass globe antique Edison bulbs (warm 2200K golden filament) in brushed antique brass sockets',
  't45-tubular':
    'hand-blown T45 elongated tubular vintage Edison filament bulbs inside minimalist aged solid brass wire cages',
  'g125-spiral':
    'hand-blown G125 sculptural spiral-filament amber antique globes in turned matte-black and solid brass holders',
  none: 'no hanging bulbs (pure architectural concealed LED illumination only)',
}

const LAMP_MOUNT_DESCRIPTIONS: Record<LampMountType, string> = {
  ceiling: 'a luxury sculptural ceiling-suspended wood branch chandelier',
  wall: 'a luxury sculptural wall-mounted wood branch sconce floating slightly off the wall on concealed solid brass standoffs',
  table: 'a luxury sculptural freestanding table/console root-and-branch luminaire',
}

const LAMP_ANGLE_DIRECTIVES: Record<LampStudioAngle, string> = {
  hero: 'CAMERA ANGLE: Straight-on centered hero studio elevation shot showing the entire luminaire clearly from end to end with generous pure white gallery margins, razor-sharp 4K architectural product photography.',
  'three-quarter':
    'CAMERA ANGLE: 45-degree three-quarter studio perspective of the EXACT SAME wood branch luminaire, revealing three-dimensional branch curvature, bark relief depth, staggered antique bulb placement, and warm LED glow.',
  detail:
    'CAMERA ANGLE: Intimate macro craftsmanship close-up of the EXACT SAME wood branch luminaire, focusing tightly on the hand-polished wood grain, natural bark fissure, turned solid brass socket, braided textile cord knot, glowing vintage filament, and recessed warm LED channel.',
  profile:
    'CAMERA ANGLE: Clean architectural side/underside profile view of the EXACT SAME wood branch luminaire, highlighting the silhouette, recessed LED channel underside, cord routing, and overall proportion for product specification sheets.',
}

function stripDataUrlPrefix(b64: string): string {
  const idx = b64.indexOf('base64,')
  return idx >= 0 ? b64.slice(idx + 7) : b64
}

export function buildLampStudioPrompt(req: LampPhotoPipelineRequest): string {
  const bulbLine =
    req.bulbStyle === 'none' || req.bulbCount <= 0
      ? 'Do NOT add any hanging lightbulbs; illuminate exclusively with the recessed warm LED channel.'
      : `Attach exactly ${req.bulbCount} ${LAMP_BULB_DESCRIPTIONS[req.bulbStyle]}, suspended naturally and artistically from the branch at subtle staggered heights.`

  const ledLine =
    req.ledLengthCm > 0
      ? `Integrate a flush, hand-milled ${req.ledLengthCm} cm warm 2700K CRI 98 optical-silicone recessed LED light strip inlaid along the natural contour/cleft of the wood, casting a soft amber architectural glow onto the polished grain.`
      : 'Do NOT add any linear LED strip; illuminate only with the antique bulbs.'

  const cordLine =
    req.cordLengthCm > 0
      ? `Use braided matte-black / dark Riga linen textile suspension cords (proportionate to ${req.cordLengthCm} cm drop length) with refined turned solid brass ceiling canopy/cord grips neatly routed along the wood.`
      : 'Keep wiring completely concealed with minimal solid brass mounting hardware and no long hanging suspension cords.'

  const bgLine =
    req.backgroundStyle === 'cutout'
      ? 'Completely remove the original background and place the finished luminaire isolated on an absolutely uniform, flat pure white (#FFFFFF) seamless cutout background with zero floor horizon, zero room elements, and clean crisp edges suitable for instant background-free transparency cutout.'
      : 'Completely remove the original background and place the finished luminaire on a pristine, gallery-grade seamless pure white (#FFFFFF) architectural studio sweep with subtle soft contact shadow only where physically natural, zero clutter, zero room furniture.'

  const extra = req.customNotes?.trim() ? `Additional artisan instructions: ${req.customNotes.trim()}` : ''

  return [
    'Transform the raw photographed wood branch into a museum-grade luxury architectural lighting piece.',
    `Product form: ${LAMP_MOUNT_DESCRIPTIONS[req.mount]}.`,
    'CRITICAL FIDELITY: Preserve the EXACT silhouette, forks, knots, bends, and natural organic character of the photographed branch in the reference image. Do NOT replace it with a generic branch.',
    'WOOD POLISHING & QUALITY: Clean, hand-sand, and oil-polish the wood to a rich satin-matte artisanal finish, enhancing fine wood grain, natural cracks, and tactile bark texture while dramatically upgrading image sharpness, dynamic range, and commercial studio lighting quality.',
    bulbLine,
    ledLine,
    cordLine,
    bgLine,
    LAMP_ANGLE_DIRECTIVES[req.angle],
    'No text, no watermarks, no logos, no labels, no hands, no people.',
    extra,
  ]
    .filter(Boolean)
    .join('\n\n')
}

interface GeminiInlinePart {
  text?: string
  inlineData?: { mimeType: string; data: string }
}

async function callGeminiLampMultimodal(req: LampPhotoPipelineRequest): Promise<string> {
  const primaryModel =
    req.modelKey && AI_MODELS[req.modelKey]?.type === 'gemini'
      ? AI_MODELS[req.modelKey].id
      : AI_MODELS['nano-banana-2'].id
  const models =
    primaryModel === 'gemini-2.5-flash-image' ? [primaryModel] : [primaryModel, 'gemini-2.5-flash-image']

  const parts: GeminiInlinePart[] = [
    { text: buildLampStudioPrompt(req) },
    { inlineData: { mimeType: req.mimeType, data: stripDataUrlPrefix(req.imageBase64) } },
  ]

  if (req.heroReferenceBase64 && req.angle !== 'hero') {
    parts.push({
      text: 'Second reference image is the finalized Hero studio shot of this exact luminaire. Match its exact polished wood tone, antique bulbs, LED strip, and brass hardware from the requested new camera angle:',
    })
    parts.push({
      inlineData: {
        mimeType: req.heroReferenceMimeType || 'image/png',
        data: stripDataUrlPrefix(req.heroReferenceBase64),
      },
    })
  }

  let lastErr: Error | null = null
  for (const modelId of models) {
    for (let k = 0; k < GEMINI_API_KEYS.length; k++) {
      const keyIdx = (currentKeyIdx + k) % GEMINI_API_KEYS.length
      const apiKey = GEMINI_API_KEYS[keyIdx]
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`
        const response = await withTimeout(
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts }],
              generationConfig: {
                responseModalities: ['IMAGE', 'TEXT'],
                imageConfig: { aspectRatio: '4:3' },
              },
            }),
          }),
          65000
        )
        if (!response.ok) {
          const errData = (await response.json().catch(() => ({}))) as { error?: { message?: string } }
          lastErr = new Error(errData.error?.message || `HTTP ${response.status}`)
          continue
        }
        const data = (await response.json()) as {
          candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[]
        }
        const outParts = data.candidates?.[0]?.content?.parts ?? []
        for (const part of outParts) {
          if (part.inlineData?.data) {
            currentKeyIdx = keyIdx
            return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`
          }
        }
        lastErr = new Error('No image returned by Gemini Nano Banana')
      } catch (err) {
        lastErr = err instanceof Error ? err : new Error(String(err))
      }
    }
  }
  throw lastErr || new Error('Gemini lamp image generation failed')
}

async function callServerLampEndpoint(req: LampPhotoPipelineRequest): Promise<string> {
  const resp = await withTimeout(
    fetch('/api/generate-lamp-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }),
    65000
  )
  const data = (await resp.json().catch(() => ({}))) as { imageDataUrl?: string; error?: string }
  if (!resp.ok || !data.imageDataUrl) {
    throw new Error(data.error || `Server generation failed (HTTP ${resp.status})`)
  }
  return data.imageDataUrl
}

export async function generateLampStudioAngle(req: LampPhotoPipelineRequest): Promise<string> {
  if (GEMINI_API_KEYS.length === 0) {
    return callServerLampEndpoint(req)
  }
  try {
    return await callGeminiLampMultimodal(req)
  } catch (clientErr) {
    try {
      return await callServerLampEndpoint(req)
    } catch {
      throw clientErr
    }
  }
}

export async function uploadGeneratedLampImage(dataUri: string, slugPrefix: string, angle: LampStudioAngle): Promise<string> {
  const blob = dataUriToBlob(dataUri)
  const ext = blob.type === 'image/jpeg' ? 'jpg' : 'png'
  const cleanPrefix = slugPrefix.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lamp'
  const path = `items/${cleanPrefix}-${angle}-${Date.now()}.${ext}`

  const { error } = await db().storage
    .from('design-images')
    .upload(path, blob, { contentType: blob.type, upsert: false })
  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = db().storage.from('design-images').getPublicUrl(path)
  return data.publicUrl
}
