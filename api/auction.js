// Serverless endpoint returning the single active featured Limit Auction for the public landing page.

function buildDefaultAuction() {
  const now = new Date()
  const startsAt = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString()
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 0, 0))
  const endsAt = new Date(dayStart.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString()

  return {
    id: 'default-vidzeme-canopy-lot-3',
    piece_id: 'ceiling-xl',
    piece_name: 'Vidzeme Canopy Hanging Light · III',
    piece_subtitle: '1-of-1 Flagship Ceiling Chandelier · 3,200-Year Bog Oak & Silver Birch',
    piece_image: 'images/branch-ceiling-xl-edison.jpg',
    piece_dimensions: '165 × 46 × 38 cm · 18.4 kg',
    piece_serial: 'KB-2026-003',
    title: 'Winter 2026 Limit Auction · Lot III',
    description:
      'A time-limited private release for our singular 165 cm flagship chandelier, complete with five mouth-blown borosilicate Edison filament bulbs, 160 cm CRI 98+ optical-silicone LED ribbon, blockchain Origin Pass, and leather-belted smoked-oak crate.',
    status: 'live',
    show_on_homepage: true,
    starts_at: startsAt,
    ends_at: endsAt,
    starting_bid_cents: 380000,
    reserve_price_cents: 450000,
    min_increment_cents: 20000,
    max_bids_per_bidder: 5,
    max_total_bids: 40,
    anti_snipe_minutes: 5,
    require_account: true,
    rules_text:
      'Registered collector account required. Maximum 5 bids per collector. Minimum step +€200. Bids placed in the final 5 minutes extend the closing clock by 5 minutes.',
    current_bid_cents: 0,
    bid_count: 0,
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const endpoint =
        `${supabaseUrl.replace(/\/$/, '')}/rest/v1/auctions` +
        `?select=id,piece_id,piece_name,piece_subtitle,piece_image,piece_dimensions,piece_serial,title,description,status,show_on_homepage,starts_at,ends_at,starting_bid_cents,reserve_price_cents,min_increment_cents,max_bids_per_bidder,max_total_bids,anti_snipe_minutes,require_account,rules_text,current_bid_cents,bid_count` +
        `&show_on_homepage=eq.true&status=in.(scheduled,live,ended)&order=updated_at.desc&limit=1`

      const resp = await fetch(endpoint, {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
      })

      if (resp.ok) {
        const rows = await resp.json()
        if (Array.isArray(rows) && rows.length > 0) {
          return res.status(200).json({ source: 'supabase', auction: rows[0] })
        }
        // Table exists, no active homepage auction
        return res.status(200).json({ source: 'supabase', auction: null })
      }
    } catch {
      // fall through to seeded default
    }
  }

  return res.status(200).json({ source: 'seed', auction: buildDefaultAuction() })
}
