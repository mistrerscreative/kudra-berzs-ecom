import type { UserAuctionBid } from '../../types/Auction.types'
import { formatEurFromCents } from '../../services/auction.service'

interface AuctionBidsTabProps {
  bids: UserAuctionBid[]
  loading: boolean
}

function formatBidDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function getStatusPill(entry: UserAuctionBid): { label: string; className: string } {
  if (entry.bid.status === 'rejected') {
    return { label: 'Rejected', className: 'bg-red-50 text-red-700 border-red-200' }
  }
  if (entry.isLeading && entry.auctionEnded) {
    return { label: 'Winning Bid', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
  }
  if (entry.isLeading) {
    return { label: 'Leading', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
  }
  return { label: 'Outbid', className: 'bg-stone-100 text-stone-600 border-stone-200' }
}

export function AuctionBidsTab({ bids, loading }: AuctionBidsTabProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
      </div>
    )
  }

  if (bids.length === 0) {
    return (
      <div className="border border-[#E5E2DC] bg-white px-6 py-16 text-center">
        <svg
          className="mx-auto mb-3 h-8 w-8 text-[#8A8582]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
          />
        </svg>
        <p className="mb-1 font-serif text-base text-[#1F1F1F]">No auction bids placed yet</p>
        <p className="mb-6 text-[12px] text-[#8A8582]">
          Every bid you place in an ORLUM Limit Auction is recorded here with live status.
        </p>
        <a
          href="/auction"
          className="inline-block border border-[#1F1F1F] bg-[#1F1F1F] px-6 py-3 text-[11px] font-sans uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#333]"
        >
          Enter Limit Auction →
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {bids.map((entry) => {
        const { bid, auction, auctionEnded } = entry
        const pill = getStatusPill(entry)
        const imgSrc = auction?.piece_image
          ? auction.piece_image.startsWith('/') || auction.piece_image.startsWith('http')
            ? auction.piece_image
            : `/${auction.piece_image}`
          : null

        return (
          <div
            key={bid.id}
            className="flex flex-col gap-4 border border-[#E5E2DC] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={auction?.piece_name ?? 'Auction piece'}
                  className="h-20 w-20 shrink-0 border border-[#E5E2DC] object-cover"
                />
              )}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] ${pill.className}`}>
                    {pill.label}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#8A8582]">
                    {bid.collector_code}
                  </span>
                </div>
                <p className="font-serif text-lg text-[#1F1F1F]">
                  {auction?.piece_name ?? 'ORLUM Limit Auction Lot'}
                </p>
                {auction?.title && (
                  <p className="text-[12px] text-[#8A8582]">{auction.title}</p>
                )}
                <p className="text-[11px] text-[#8A8582]">
                  Placed {formatBidDate(bid.created_at)}
                  {auction && auction.current_bid_cents > 0 && (
                    <> · Current Last Price: <strong className="font-medium text-[#1F1F1F]">{formatEurFromCents(auction.current_bid_cents)}</strong></>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-row items-center justify-between gap-4 border-t border-[#E5E2DC] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
              <div className="text-left sm:text-right">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8582]">Your Bid</p>
                <p className="font-serif text-2xl font-light text-[#1F1F1F]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatEurFromCents(bid.amount_cents)}
                </p>
              </div>
              <a
                href="/auction"
                className="border border-[#E5E2DC] px-4 py-2 text-[10px] font-sans uppercase tracking-[0.2em] text-[#1F1F1F] transition-colors hover:border-[#1F1F1F]"
              >
                {auctionEnded ? 'View Lot' : 'Open Auction →'}
              </a>
            </div>
          </div>
        )
      })}
    </div>
  )
}
