const BULB_DESCRIPTIONS = {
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

const MOUNT_DESCRIPTIONS = {
  ceiling: 'a luxury sculptural ceiling-suspended wood branch chandelier',
  wall: 'a luxury sculptural wall-mounted wood branch sconce floating slightly off the wall on concealed solid brass standoffs',
  table: 'a luxury sculptural freestanding table/console root-and-branch luminaire',
}

const ANGLE_DIRECTIVES = {
  hero: 'CAMERA ANGLE: Straight-on centered hero studio elevation shot showing the entire luminaire clearly from end to end with generous pure white gallery margins, razor-sharp 4K architectural product photography.',
  'three-quarter':
    'CAMERA ANGLE: 45-degree three-quarter studio perspective of the EXACT SAME wood branch luminaire, revealing three-dimensional branch curvature, bark relief depth, staggered antique bulb placement, and warm LED glow.',
  detail:
    'CAMERA ANGLE: Intimate macro craftsmanship close-up of the EXACT SAME wood branch luminaire, focusing tightly on the hand-polished wood grain, natural bark fissure, turned solid brass socket, braided textile cord knot, glowing vintage filament, and recessed warm LED channel.',
  profile:
    'CAMERA ANGLE: Clean architectural side/underside profile view of the EXACT SAME wood branch luminaire, highlighting the silhouette, recessed LED channel underside, cord routing, and overall proportion for product specification sheets.',
}

export function stripDataUrl(b64) {
  if (!b64 || typeof b64 !== 'string') return ''
  const idx = b64.indexOf('base64,')
  return idx >= 0 ? b64.slice(idx + 7) : b64
}

export function resolveGeminiApiKeys(env = process.env) {
  const raw = [
    env.GEMINI_API_KEY,
    env.GOOGLE_API_KEY,
    env.VITE_GEMINI_API_KEY_3,
    env.VITE_GEMINI_API_KEY_2,
    env.VITE_GEMINI_API_KEY_1,
  ]
  const seen = new Set()
  const out = []
  for (const val of raw) {
    const trimmed = typeof val === 'string' ? val.trim() : ''
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed)
      out.push(trimmed)
    }
  }
  return out
}

export function buildLampServerPrompt({
  angle = 'hero',
  mount = 'ceiling',
  bulbStyle = 'st64-amber',
  bulbCount = 3,
  ledLengthCm = 80,
  cordLengthCm = 150,
  backgroundStyle = 'white',
  customNotes = '',
} = {}) {
  const bulbLine =
    bulbStyle === 'none' || Number(bulbCount) <= 0
      ? 'Do NOT add any hanging lightbulbs; illuminate exclusively with the recessed warm LED channel.'
      : `Attach exactly ${Number(bulbCount)} ${BULB_DESCRIPTIONS[bulbStyle] || BULB_DESCRIPTIONS['st64-amber']}, suspended naturally and artistically from the branch at subtle staggered heights.`

  const ledLine =
    Number(ledLengthCm) > 0
      ? `Integrate a flush, hand-milled ${Number(ledLengthCm)} cm warm 2700K CRI 98 optical-silicone recessed LED light strip inlaid along the natural contour/cleft of the wood, casting a soft amber architectural glow onto the polished grain.`
      : 'Do NOT add any linear LED strip; illuminate only with the antique bulbs.'

  const cordLine =
    Number(cordLengthCm) > 0
      ? `Use braided matte-black / dark Riga linen textile suspension cords (proportionate to ${Number(cordLengthCm)} cm drop length) with refined turned solid brass ceiling canopy/cord grips neatly routed along the wood.`
      : 'Keep wiring completely concealed with minimal solid brass mounting hardware and no long hanging suspension cords.'

  const bgLine =
    backgroundStyle === 'cutout'
      ? 'Completely remove the original background and place the finished luminaire isolated on an absolutely uniform, flat pure white (#FFFFFF) seamless cutout background with zero floor horizon, zero room elements, and clean crisp edges suitable for instant transparency cutout.'
      : 'Completely remove the original background and place the finished luminaire on a pristine, gallery-grade seamless pure white (#FFFFFF) architectural studio sweep with subtle soft contact shadow only where physically natural, zero clutter, zero room furniture.'

  return [
    'Transform the raw photographed wood branch into a museum-grade luxury architectural lighting piece.',
    `Product form: ${MOUNT_DESCRIPTIONS[mount] || MOUNT_DESCRIPTIONS.ceiling}.`,
    'CRITICAL FIDELITY: Preserve the EXACT silhouette, forks, knots, bends, and natural organic character of the photographed branch in the reference image. Do NOT replace it with a generic branch.',
    'WOOD POLISHING & QUALITY: Clean, hand-sand, and oil-polish the wood to a rich satin-matte artisanal finish, enhancing fine wood grain, natural cracks, and tactile bark texture while dramatically upgrading image sharpness, dynamic range, and commercial studio lighting quality.',
    bulbLine,
    ledLine,
    cordLine,
    bgLine,
    ANGLE_DIRECTIVES[angle] || ANGLE_DIRECTIVES.hero,
    'No text, no watermarks, no logos, no labels, no hands, no people.',
    customNotes && customNotes.trim() ? `Additional artisan instructions: ${customNotes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')
}

async function callGeminiImageModel(apiKey, model, parts, aspectRatio = '4:3') {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseModalities: ['IMAGE', 'TEXT'], imageConfig: { aspectRatio } },
    }),
  })
  const data = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Gemini HTTP ${resp.status}`)
    err.status = resp.status
    throw err
  }

  const outParts = data?.candidates?.[0]?.content?.parts || []
  for (const p of outParts) {
    const inline = p.inlineData || p.inline_data
    if (inline?.data) {
      return {
        model,
        mimeType: inline.mimeType || inline.mime_type || 'image/png',
        imageDataUrl: `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}`,
      }
    }
  }
  const err = new Error('Gemini returned no image output.')
  err.status = 502
  throw err
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const apiKeys = resolveGeminiApiKeys(process.env)
  if (apiKeys.length === 0) {
    return res.status(503).json({
      error:
        'Google Gemini API key is not configured. Set GEMINI_API_KEY (or GOOGLE_API_KEY) in Vercel Environment Variables.',
    })
  }

  try {
    const {
      imageBase64,
      mimeType = 'image/jpeg',
      heroReferenceBase64,
      heroReferenceMimeType = 'image/png',
      angle = 'hero',
      mount = 'ceiling',
      bulbStyle = 'st64-amber',
      bulbCount = 3,
      ledLengthCm = 80,
      cordLengthCm = 150,
      backgroundStyle = 'white',
      aspectRatio = '4:3',
      customNotes = '',
    } = req.body || {}

    const cleanBranch = stripDataUrl(imageBase64)
    if (!cleanBranch) return res.status(400).json({ error: 'Missing branch photo (imageBase64)' })

    const prompt = buildLampServerPrompt({
      angle,
      mount,
      bulbStyle,
      bulbCount,
      ledLengthCm,
      cordLengthCm,
      backgroundStyle,
      customNotes,
    })

    const parts = [{ text: prompt }, { inlineData: { mimeType, data: cleanBranch } }]
    const cleanHero = stripDataUrl(heroReferenceBase64)
    if (cleanHero && angle !== 'hero') {
      parts.push({
        text: 'Second reference image is the finalized Hero studio shot of this exact luminaire. Match its exact polished wood tone, antique bulbs, LED strip, and brass hardware from the requested new camera angle:',
      })
      parts.push({ inlineData: { mimeType: heroReferenceMimeType, data: cleanHero } })
    }

    const primaryModel = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image-preview'
    const models = primaryModel === 'gemini-2.5-flash-image'
      ? [primaryModel]
      : [primaryModel, 'gemini-2.5-flash-image']

    let lastErr = null
    for (const model of models) {
      for (const apiKey of apiKeys) {
        try {
          const result = await callGeminiImageModel(apiKey, model, parts, aspectRatio)
          return res.status(200).json({
            ok: true,
            angle,
            model: result.model,
            mimeType: result.mimeType,
            imageDataUrl: result.imageDataUrl,
          })
        } catch (err) {
          lastErr = err
        }
      }
    }

    const status = lastErr?.status && lastErr.status >= 400 && lastErr.status < 600 ? lastErr.status : 500
    return res.status(status).json({ error: lastErr?.message || 'Generation failed' })
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Generation failed' })
  }
}
