import { resolveGeminiApiKeys } from './generate-lamp-photo.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  const geminiKeys = resolveGeminiApiKeys(process.env)
  const hasSupabase = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
      (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  )

  return res.status(200).json({
    ok: true,
    brand: 'ORLUM · Sculptural Timber Lighting · Latvia',
    backend: 'Sundun-ecom (Supabase + Stripe + Nano Banana 2)',
    supabaseConfigured: hasSupabase,
    supabaseCollection: process.env.SUPABASE_COLLECTION || 'kudra-berzs',
    geminiConfigured: geminiKeys.length > 0,
    imageModel: process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image-preview',
  })
}
