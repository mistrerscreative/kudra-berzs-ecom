import fs from 'node:fs/promises'
import path from 'node:path'
import { fetchSupabaseProducts } from '../public/supabase-bridge.js'

async function readFallbackCatalog() {
  const candidates = [
    path.join(process.cwd(), 'public', 'catalog.json'),
    path.join(process.cwd(), 'dist', 'catalog.json'),
    path.join(process.cwd(), 'catalog.json'),
  ]
  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, 'utf8')
      const parsed = JSON.parse(raw)
      return { source: 'catalog.json', ...parsed }
    } catch {
      // try next path
    }
  }
  return { source: 'empty', updatedAt: new Date().toISOString(), pieces: [] }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  const collection = process.env.SUPABASE_COLLECTION || 'kudra-berzs'

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const data = await fetchSupabaseProducts({
        supabaseUrl,
        supabaseAnonKey,
        collection,
        allowAllFallback: true,
      })
      if (Array.isArray(data.pieces) && data.pieces.length > 0) {
        return res.status(200).json(data)
      }
    } catch (err) {
      console.error('[api/catalog] Supabase read failed, falling back to catalog.json:', err)
    }
  }

  const fallback = await readFallbackCatalog()
  return res.status(200).json(fallback)
}
