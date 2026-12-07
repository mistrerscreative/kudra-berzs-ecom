export type AuctionStatus = 'draft' | 'scheduled' | 'live' | 'ended'

export type AuctionBidStatus = 'accepted' | 'rejected'

export interface Auction {
  id: string
  piece_id: string
  piece_name: string
  piece_subtitle: string
  piece_image: string
  piece_dimensions: string
  piece_serial: string
  title: string
  description: string
  status: AuctionStatus
  show_on_homepage: boolean
  starts_at: string
  ends_at: string
  starting_bid_cents: number
  reserve_price_cents: number | null
  min_increment_cents: number
  max_bids_per_bidder: number
  max_total_bids: number | null
  anti_snipe_minutes: number
  require_account: boolean
  rules_text: string
  current_bid_cents: number
  bid_count: number
  winner_user_id: string | null
  created_at: string
  updated_at: string
}

export interface AuctionBid {
  id: string
  auction_id: string
  user_id: string
  bidder_name: string
  bidder_email: string
  collector_code: string
  amount_cents: number
  status: AuctionBidStatus
  created_at: string
}

export interface SaveAuctionInput {
  id?: string
  piece_id: string
  piece_name: string
  piece_subtitle: string
  piece_image: string
  piece_dimensions: string
  piece_serial: string
  title: string
  description: string
  status: AuctionStatus
  show_on_homepage: boolean
  starts_at: string
  ends_at: string
  starting_bid_cents: number
  reserve_price_cents: number | null
  min_increment_cents: number
  max_bids_per_bidder: number
  max_total_bids: number | null
  anti_snipe_minutes: number
  require_account: boolean
  rules_text: string
}

export interface CatalogPieceSummary {
  id: string
  name: string
  subtitle: string
  image: string
  gallery: string[]
  dimensions: string
  serial: string
  priceEur: number
  mount: string
  region: string
}

export interface UserAuctionBid {
  bid: AuctionBid
  auction: Auction | null
  isLeading: boolean
  auctionEnded: boolean
}
