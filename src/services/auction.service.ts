import { db, supabase } from './supabaseClient'
import { createClient, findClientByEmail, updateClient } from './clients.service'
import { createOrder, generateOrderNumber } from './orders.service'
import type { Order } from '../types/Order.types'
import type {
  Auction,
  AuctionBid,
  AuctionBidStatus,
  CatalogPieceSummary,
  SaveAuctionInput,
  UserAuctionBid,
} from '../types/Auction.types'

const LOCAL_AUCTION_KEY = 'orlum_limit_auction_override_v1'
const LOCAL_BIDS_KEY = 'orlum_limit_auction_bids_v1'

/** Default initial featured lot (Vidzeme Canopy · III) used when DB migration is pending */
export function buildDefaultFeaturedAuction(): Auction {
  const now = new Date()
  const startsAt = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString()
  // Fixed 5-day rolling window anchored to start of current UTC day so countdown stays steady across refreshes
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
      'Registered collector account required. Maximum 5 bids per collector. Minimum step +€200. Bids placed in the final 5 minutes extend the closing clock by 5 minutes. Final invoice & delivery arranged privately by our Riga atelier.',
    current_bid_cents: 0,
    bid_count: 0,
    winner_user_id: null,
    created_at: startsAt,
    updated_at: startsAt,
  }
}

function readLocalAuction(): Auction | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_AUCTION_KEY)
    return raw ? (JSON.parse(raw) as Auction) : null
  } catch {
    return null
  }
}

function writeLocalAuction(auction: Auction): void {
  try {
    window.localStorage.setItem(LOCAL_AUCTION_KEY, JSON.stringify(auction))
  } catch {
    // ignore storage quota errors
  }
}

function readLocalBids(auctionId: string): AuctionBid[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_BIDS_KEY)
    const all = raw ? (JSON.parse(raw) as AuctionBid[]) : []
    return all.filter((b) => b.auction_id === auctionId)
  } catch {
    return []
  }
}

function writeLocalBids(bids: AuctionBid[]): void {
  try {
    window.localStorage.setItem(LOCAL_BIDS_KEY, JSON.stringify(bids))
  } catch {
    // ignore storage quota errors
  }
}

interface RawCatalogPiece {
  id: string
  name: string
  subtitle?: string
  priceEur?: number
  mount?: string
  serial?: string
  specs?: { dimensions?: string; weight?: string }
  origin?: { region?: string }
  photos?: Array<{ url?: string }>
  gallery?: Array<{ url?: string }>
}

export async function loadCatalogPieces(): Promise<CatalogPieceSummary[]> {
  try {
    const res = await fetch('/catalog.json', { cache: 'no-store' })
    if (!res.ok) return []
    const json = (await res.json()) as { pieces?: RawCatalogPiece[] }
    const pieces = Array.isArray(json.pieces) ? json.pieces : []
    return pieces.map((p) => {
      const hero = p.photos?.[0]?.url ?? 'images/branch-ceiling-xl-edison.jpg'
      const interiorImgs = (p.gallery ?? []).map((g) => g.url ?? '').filter(Boolean)
      const dims = [p.specs?.dimensions, p.specs?.weight].filter(Boolean).join(' · ')
      return {
        id: p.id,
        name: p.name,
        subtitle: p.subtitle ?? '',
        image: hero,
        gallery: [hero, ...interiorImgs],
        dimensions: dims,
        serial: p.serial ?? '',
        priceEur: p.priceEur ?? 0,
        mount: p.mount ?? '',
        region: p.origin?.region ?? 'Latvia',
      }
    })
  } catch {
    return []
  }
}

export async function getFeaturedAuction(): Promise<{ auction: Auction | null; fromFallback: boolean }> {
  try {
    const { data, error } = await supabase
      .from('auctions')
      .select('*')
      .eq('show_on_homepage', true)
      .in('status', ['scheduled', 'live', 'ended'])
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!error && data) {
      return { auction: data as Auction, fromFallback: false }
    }
  } catch {
    // fallback below
  }

  const local = readLocalAuction()
  if (local) return { auction: local, fromFallback: true }
  return { auction: buildDefaultFeaturedAuction(), fromFallback: true }
}

export async function listAuctions(): Promise<{ auctions: Auction[]; fromFallback: boolean }> {
  try {
    const { data, error } = await db()
      .from('auctions')
      .select('*')
      .order('show_on_homepage', { ascending: false })
      .order('updated_at', { ascending: false })

    if (!error && Array.isArray(data)) {
      return { auctions: data as Auction[], fromFallback: false }
    }
  } catch {
    // fallback below
  }

  const local = readLocalAuction() ?? buildDefaultFeaturedAuction()
  return { auctions: [local], fromFallback: true }
}

export async function saveAuction(input: SaveAuctionInput): Promise<{ auction: Auction; fromFallback: boolean }> {
  try {
    // Enforce single featured homepage product
    if (input.show_on_homepage) {
      const clearQuery = db().from('auctions').update({ show_on_homepage: false }).eq('show_on_homepage', true)
      if (input.id && !input.id.startsWith('default-')) {
        await clearQuery.neq('id', input.id)
      } else {
        await clearQuery
      }
    }

    const payload = {
      piece_id: input.piece_id,
      piece_name: input.piece_name,
      piece_subtitle: input.piece_subtitle,
      piece_image: input.piece_image,
      piece_dimensions: input.piece_dimensions,
      piece_serial: input.piece_serial,
      title: input.title,
      description: input.description,
      status: input.status,
      show_on_homepage: input.show_on_homepage,
      starts_at: input.starts_at,
      ends_at: input.ends_at,
      starting_bid_cents: input.starting_bid_cents,
      reserve_price_cents: input.reserve_price_cents,
      min_increment_cents: input.min_increment_cents,
      max_bids_per_bidder: input.max_bids_per_bidder,
      max_total_bids: input.max_total_bids,
      anti_snipe_minutes: input.anti_snipe_minutes,
      require_account: input.require_account,
      rules_text: input.rules_text,
      updated_at: new Date().toISOString(),
    }

    if (input.id && !input.id.startsWith('default-')) {
      const { data, error } = await db()
        .from('auctions')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
      if (!error && data) {
        writeLocalAuction(data as Auction)
        return { auction: data as Auction, fromFallback: false }
      }
    } else {
      const { data, error } = await db()
        .from('auctions')
        .insert(payload)
        .select('*')
        .single()
      if (!error && data) {
        writeLocalAuction(data as Auction)
        return { auction: data as Auction, fromFallback: false }
      }
    }
  } catch {
    // fallback below
  }

  const prev = readLocalAuction() ?? buildDefaultFeaturedAuction()
  const updated: Auction = {
    ...prev,
    ...input,
    id: input.id ?? prev.id,
    updated_at: new Date().toISOString(),
  }
  writeLocalAuction(updated)
  return { auction: updated, fromFallback: true }
}

export async function listBidsForAuction(auctionId: string): Promise<AuctionBid[]> {
  if (!auctionId.startsWith('default-')) {
    try {
      const { data, error } = await db()
        .from('auction_bids')
        .select('*')
        .eq('auction_id', auctionId)
        .order('created_at', { ascending: false })

      if (!error && Array.isArray(data)) {
        return data as AuctionBid[]
      }
    } catch {
      // fallback below
    }
  }
  return readLocalBids(auctionId)
}

export async function placeAuctionBid(
  auction: Auction,
  amountCents: number,
  bidderName: string,
  user: { id: string; email: string },
): Promise<AuctionBid> {
  // Validate Limit Auction rules client-side first for instant feedback
  const now = Date.now()
  const startsMs = new Date(auction.starts_at).getTime()
  const endsMs = new Date(auction.ends_at).getTime()

  if (auction.status !== 'live' || now < startsMs || now >= endsMs) {
    throw new Error('This Limit Auction is not currently open for bidding.')
  }

  const minRequired =
    auction.current_bid_cents === 0
      ? auction.starting_bid_cents
      : auction.current_bid_cents + auction.min_increment_cents

  if (amountCents < minRequired) {
    throw new Error(`Minimum allowed bid is €${Math.round(minRequired / 100).toLocaleString('en-IE')}.`)
  }

  if (!auction.id.startsWith('default-')) {
    const { data, error } = await supabase.rpc('place_auction_bid', {
      p_auction_id: auction.id,
      p_amount_cents: amountCents,
      p_bidder_name: bidderName,
    })
    if (error) throw new Error(error.message)
    return data as AuctionBid
  }

  // Fallback local enforcement when Supabase migration hasn't been applied yet
  const existing = readLocalBids(auction.id)
  const accepted = existing.filter((b) => b.status === 'accepted')
  const userBids = accepted.filter((b) => b.user_id === user.id)

  if (userBids.length >= auction.max_bids_per_bidder) {
    throw new Error(`You have reached the limit of ${auction.max_bids_per_bidder} bids for this auction.`)
  }
  if (auction.max_total_bids !== null && accepted.length >= auction.max_total_bids) {
    throw new Error(`Maximum total bids (${auction.max_total_bids}) reached for this Limit Auction.`)
  }

  const bid: AuctionBid = {
    id: `local-bid-${Date.now()}`,
    auction_id: auction.id,
    user_id: user.id,
    bidder_name: bidderName || user.email.split('@')[0],
    bidder_email: user.email,
    collector_code: `Collector #${user.id.replace(/-/g, '').slice(0, 4).toUpperCase()}`,
    amount_cents: amountCents,
    status: 'accepted',
    created_at: new Date().toISOString(),
  }

  writeLocalBids([bid, ...existing])

  const antiSnipeMs = auction.anti_snipe_minutes * 60 * 1000
  const nextEndsAt =
    antiSnipeMs > 0 && endsMs - now <= antiSnipeMs
      ? new Date(now + antiSnipeMs).toISOString()
      : auction.ends_at

  writeLocalAuction({
    ...auction,
    current_bid_cents: amountCents,
    bid_count: accepted.length + 1,
    ends_at: nextEndsAt,
    updated_at: new Date().toISOString(),
  })

  return bid
}

export async function updateBidStatus(bidId: string, auctionId: string, status: AuctionBidStatus): Promise<void> {
  if (!bidId.startsWith('local-bid-')) {
    const { error } = await db()
      .from('auction_bids')
      .update({ status })
      .eq('id', bidId)
    if (error) throw error
    return
  }

  const bids = readLocalBids(auctionId).map((b) => (b.id === bidId ? { ...b, status } : b))
  writeLocalBids(bids)
}

export function formatEurFromCents(cents: number): string {
  return `€${Math.round(cents / 100).toLocaleString('en-IE')}`
}

export interface ConvertedAuctionOrderRef {
  orderId: string
  orderNumber: string
}

export async function findConvertedOrdersForAuction(
  auctionId: string,
): Promise<Record<string, ConvertedAuctionOrderRef>> {
  const result: Record<string, ConvertedAuctionOrderRef> = {}
  try {
    const { data, error } = await db()
      .from('orders')
      .select('id, order_number, special_requests')
      .eq('utm_source', 'limit_auction')
      .eq('utm_campaign', auctionId)

    if (!error && Array.isArray(data)) {
      for (const row of data as { id: string; order_number: string; special_requests: string | null }[]) {
        const match = row.special_requests?.match(/Bid ID:\s*([^\s·]+)/)
        if (match?.[1]) {
          result[match[1]] = { orderId: row.id, orderNumber: row.order_number }
        }
      }
    }
  } catch {
    // non-fatal if orders query is unavailable
  }
  return result
}

export async function convertWinningBidToOrder(
  auction: Auction,
  bid: AuctionBid,
  options: { endAuction?: boolean } = {},
): Promise<Order> {
  // 1. Guard against duplicate conversion of the same bid
  const existingMap = await findConvertedOrdersForAuction(auction.id)
  const existingRef = existingMap[bid.id]
  if (existingRef) {
    const { data: existingOrder, error: existingErr } = await db()
      .from('orders')
      .select('*')
      .eq('id', existingRef.orderId)
      .single()
    if (!existingErr && existingOrder) return existingOrder as Order
  }

  // 2. Find or create the winning collector's client record (linked to user_id so it appears in /account -> My Orders)
  let clientId: string | null = null
  if (bid.user_id) {
    const { data: byUser } = await db()
      .from('clients')
      .select('id, status')
      .eq('user_id', bid.user_id)
      .limit(1)
      .maybeSingle()
    if (byUser?.id) {
      clientId = byUser.id as string
      if (byUser.status === 'lead') {
        await updateClient(clientId, { status: 'client' }).catch(() => {})
      }
    }
  }

  if (!clientId) {
    const byEmail = await findClientByEmail(bid.bidder_email)
    if (byEmail) {
      clientId = byEmail.id
      const patch: Partial<{ user_id: string; status: 'client' }> = {}
      if (!byEmail.user_id && bid.user_id) patch.user_id = bid.user_id
      if (byEmail.status === 'lead') patch.status = 'client'
      if (Object.keys(patch).length > 0) {
        await updateClient(clientId, patch).catch(() => {})
      }
    } else {
      const createdClient = await createClient({
        full_name: bid.bidder_name.trim() || bid.bidder_email.split('@')[0],
        phone: '',
        email: bid.bidder_email.trim().toLowerCase(),
        city: '',
        country: '',
        street: '',
        postal_code: '',
        user_id: bid.user_id || null,
        preferred_contact: 'email',
        source: 'other',
        status: 'client',
        notes: `Winning collector from Limit Auction "${auction.title}" (${bid.collector_code})`,
      })
      clientId = createdClient.id
    }
  }

  // 3. Create the Admin Order with winning bid amount (in cents) and valid enum values
  const orderNumber = await generateOrderNumber()
  const imageUrl = auction.piece_image
    ? auction.piece_image.startsWith('/') || auction.piece_image.startsWith('http')
      ? auction.piece_image
      : `/${auction.piece_image}`
    : null

  const order = await createOrder({
    order_number: orderNumber,
    client_id: clientId,
    status: 'order_confirmed',
    wood: 'oak',
    style: 'custom',
    color: 'custom',
    hardware: 'brass',
    decoration: 'custom',
    special_requests: [
      `Limit Auction Winner · ${auction.piece_name}${auction.piece_serial ? ` (${auction.piece_serial})` : ''}`,
      auction.piece_dimensions ? `Dimensions: ${auction.piece_dimensions}` : null,
      `Auction: "${auction.title}" · Winning bid ${formatEurFromCents(bid.amount_cents)} by ${bid.bidder_name} (${bid.collector_code})`,
      `Includes Origin Pass + Leather-Belted Smoked-Oak Crate · Bid ID: ${bid.id}`,
    ]
      .filter(Boolean)
      .join(' · '),
    design_image_url: imageUrl,
    quoted_price: bid.amount_cents,
    delivery_price: null,
    vat_percent: 21,
    utm_source: 'limit_auction',
    utm_medium: 'auction_bid',
    utm_campaign: auction.id,
  })

  // 4. Optionally close the auction & hide the live homepage banner
  if (options.endAuction) {
    try {
      await db()
        .from('auctions')
        .update({ status: 'ended', show_on_homepage: false })
        .eq('id', auction.id)
    } catch {
      // fall through to local override
    }
    const local = readLocalAuction()
    if (local && local.id === auction.id) {
      writeLocalAuction({ ...local, status: 'ended', show_on_homepage: false })
    }
  }

  return order
}

function readAllLocalBids(): AuctionBid[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_BIDS_KEY)
    return raw ? (JSON.parse(raw) as AuctionBid[]) : []
  } catch {
    return []
  }
}

export async function listUserAuctionBids(userId: string): Promise<UserAuctionBid[]> {
  let bids: AuctionBid[] = []
  const auctionMap = new Map<string, Auction>()

  try {
    const { data, error } = await supabase
      .from('auction_bids')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (!error && Array.isArray(data)) {
      bids = data as AuctionBid[]
      const auctionIds = [...new Set(bids.map((b) => b.auction_id))]
      if (auctionIds.length > 0) {
        const { data: auctionsData } = await supabase
          .from('auctions')
          .select('*')
          .in('id', auctionIds)
        if (Array.isArray(auctionsData)) {
          for (const a of auctionsData as Auction[]) {
            auctionMap.set(a.id, a)
          }
        }
      }
    }
  } catch {
    // fallback handled below
  }

  // Merge any local fallback bids (when 043_limit_auctions.sql is not yet applied)
  const localBids = readAllLocalBids().filter((b) => b.user_id === userId)
  if (localBids.length > 0) {
    const fallbackAuction = readLocalAuction() ?? buildDefaultFeaturedAuction()
    auctionMap.set(fallbackAuction.id, fallbackAuction)
    const seen = new Set(bids.map((b) => b.id))
    for (const lb of localBids) {
      if (!seen.has(lb.id)) bids.push(lb)
    }
    bids.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  // Track highest accepted bid id per auction so only the top bid shows Leading
  const highestAcceptedByAuction = new Map<string, string>()
  for (const b of bids) {
    if (b.status !== 'accepted') continue
    const prevId = highestAcceptedByAuction.get(b.auction_id)
    if (!prevId) {
      highestAcceptedByAuction.set(b.auction_id, b.id)
    } else {
      const prev = bids.find((x) => x.id === prevId)
      if (prev && b.amount_cents > prev.amount_cents) {
        highestAcceptedByAuction.set(b.auction_id, b.id)
      }
    }
  }

  const now = Date.now()
  return bids.map((bid) => {
    const auction = auctionMap.get(bid.auction_id) ?? null
    const auctionEnded = auction
      ? auction.status === 'ended' || now >= new Date(auction.ends_at).getTime()
      : false
    const isTopForUser = highestAcceptedByAuction.get(bid.auction_id) === bid.id
    const isLeading = Boolean(
      auction &&
        bid.status === 'accepted' &&
        isTopForUser &&
        auction.current_bid_cents > 0 &&
        bid.amount_cents >= auction.current_bid_cents,
    )
    return { bid, auction, isLeading, auctionEnded }
  })
}
