import { useEffect, useMemo, useState } from 'react'
import { useCountdown, useFeaturedAuction } from '../../hooks/useAuction'
import { formatEurFromCents, placeAuctionBid } from '../../services/auction.service'
import { getSession, onAuthStateChange, signOut } from '../../services/auth.service'
import { AuctionAuthGate } from '../../components/auction/AuctionAuthGate'

interface AuthUserSummary {
  id: string
  email: string
  name: string
}

export const AuctionPage = () => {
  const { auction, bids, piece, isLoading, refresh } = useFeaturedAuction()
  const countdown = useCountdown(auction?.starts_at ?? null, auction?.ends_at ?? null)

  const [user, setUser] = useState<AuthUserSummary | null>(null)
  const [activePhotoIdx, setActivePhotoIdx] = useState(0)
  const [bidEurInput, setBidEurInput] = useState('')
  const [placingBid, setPlacingBid] = useState(false)
  const [bidError, setBidError] = useState<string | null>(null)
  const [bidSuccess, setBidSuccess] = useState<string | null>(null)

  const syncUser = async () => {
    try {
      const session = await getSession()
      if (session?.user) {
        const meta = session.user.user_metadata as Record<string, unknown> | undefined
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          name: typeof meta?.name === 'string' ? meta.name : (session.user.email ?? '').split('@')[0],
        })
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    }
  }

  useEffect(() => {
    void syncUser()
    const { data } = onAuthStateChange(async () => {
      await syncUser()
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const acceptedBids = useMemo(() => bids.filter((b) => b.status === 'accepted'), [bids])

  const minNextBidCents = useMemo(() => {
    if (!auction) return 0
    return auction.current_bid_cents === 0
      ? auction.starting_bid_cents
      : auction.current_bid_cents + auction.min_increment_cents
  }, [auction])

  useEffect(() => {
    if (minNextBidCents > 0) {
      setBidEurInput(String(Math.round(minNextBidCents / 100)))
    }
  }, [minNextBidCents])

  const userBidCount = useMemo(
    () => (user ? acceptedBids.filter((b) => b.user_id === user.id).length : 0),
    [acceptedBids, user],
  )

  const galleryImages = useMemo(() => {
    const list = piece?.gallery ?? []
    if (list.length > 0) return list.map((u) => (u.startsWith('/') ? u : `/${u}`))
    if (auction?.piece_image) {
      return [auction.piece_image.startsWith('/') ? auction.piece_image : `/${auction.piece_image}`]
    }
    return ['/images/branch-ceiling-xl-edison.jpg']
  }, [piece, auction])

  const reserveMet =
    auction !== null &&
    (auction.reserve_price_cents === null || auction.current_bid_cents >= auction.reserve_price_cents)

  const isBiddingOpen =
    auction !== null && auction.status === 'live' && !countdown.isBeforeStart && !countdown.isEnded

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auction || !user) return
    setBidError(null)
    setBidSuccess(null)

    const parsedEur = Number(bidEurInput)
    if (!Number.isFinite(parsedEur) || parsedEur <= 0) {
      setBidError('Please enter a valid bid amount in EUR.')
      return
    }

    setPlacingBid(true)
    try {
      const amountCents = Math.round(parsedEur * 100)
      await placeAuctionBid(auction, amountCents, user.name, { id: user.id, email: user.email })
      setBidSuccess(`Bid of ${formatEurFromCents(amountCents)} recorded. You are currently the highest bidder.`)
      await refresh()
    } catch (err) {
      setBidError(err instanceof Error ? err.message : 'Unable to place bid.')
    } finally {
      setPlacingBid(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf9f6] text-[#14110e]" style={{ fontFamily: "'Montserrat', -apple-system, sans-serif" }}>
      {/* Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#fbf9f6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1260px] items-center justify-between px-5 sm:px-9">
          <a href="/kudra-landing.html" className="text-base font-light uppercase tracking-[0.34em] text-[#14110e]">
            ORLUM
          </a>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a href="/about.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">About</a>
            <a href="/collections.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">Collections</a>
            <a href="/passport.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">Passport</a>
            <a href="/gifts.html" className="text-[11px] uppercase tracking-[0.22em] text-stone-600 hover:text-[#14110e]">Gifts</a>
            <a href="/auction" className="border-b border-[#c99252] pb-1 text-[11px] uppercase tracking-[0.22em] text-[#14110e]">Auction</a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-[11px] tracking-wide text-stone-600 sm:inline">{user.email}</span>
                <button
                  type="button"
                  onClick={async () => { await signOut(); setUser(null) }}
                  className="border border-stone-300 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-stone-700 hover:border-[#14110e] hover:text-[#14110e]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <a
                href="/kudra-landing.html#collection"
                className="border border-[#14110e] px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#14110e] hover:bg-[#14110e] hover:text-white"
              >
                Back to Vault
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1260px] px-5 py-10 sm:px-9 sm:py-14">
        {isLoading ? (
          <div className="py-24 text-center text-xs uppercase tracking-[0.26em] text-stone-500">
            Loading Limit Auction…
          </div>
        ) : !auction ? (
          <div className="mx-auto max-w-xl border border-stone-200 bg-white p-10 text-center">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#c99252]">Limit Auction</p>
            <h1 className="mt-3 text-2xl font-light">No Active Auction Right Now</h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Our Riga atelier opens one curated 1-of-1 sculpture per Limit Auction window. Explore the current nine-piece collection while the next lot prepares.
            </p>
            <a
              href="/collections.html"
              className="mt-6 inline-block bg-[#14110e] px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-white"
            >
              Browse Collections
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Featured 1-of-1 Piece Gallery */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden border border-stone-200 bg-[#120f0c]">
                <img
                  src={galleryImages[activePhotoIdx] ?? galleryImages[0]}
                  alt={auction.piece_name}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              {galleryImages.length > 1 && (
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {galleryImages.slice(0, 5).map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`overflow-hidden border transition ${
                        idx === activePhotoIdx ? 'border-[#14110e] opacity-100' : 'border-stone-200 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`${auction.piece_name} view ${idx + 1}`} className="aspect-[4/3] w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-6 border border-stone-200 bg-white p-6">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c99252]">
                  Featured 1-of-1 Lot · {auction.piece_serial || 'Riga Vault'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{auction.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-100 pt-4 text-[11px] uppercase tracking-[0.18em] text-stone-600">
                  {auction.piece_dimensions && <span>{auction.piece_dimensions}</span>}
                  <a
                    href={`/piece.html?id=${encodeURIComponent(auction.piece_id)}`}
                    className="text-[#14110e] underline underline-offset-4 hover:text-[#c99252]"
                  >
                    Full Story &amp; Specs →
                  </a>
                  <a
                    href="/passport.html"
                    className="text-[#14110e] underline underline-offset-4 hover:text-[#c99252]"
                  >
                    Origin Pass →
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Live Timer, Limit Rules & Bidding Ledger */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 bg-[#14110e] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-white">
                    <span className={`h-1.5 w-1.5 rounded-full ${isBiddingOpen ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    {isBiddingOpen ? 'Limit Auction Live' : countdown.isBeforeStart ? 'Scheduled' : 'Auction Closed'}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{auction.title}</span>
                </div>
                <h1 className="mt-3 text-3xl font-extralight tracking-tight text-[#14110e] sm:text-4xl">
                  {auction.piece_name}
                </h1>
                {auction.piece_subtitle && (
                  <p className="mt-1.5 text-sm text-stone-600">{auction.piece_subtitle}</p>
                )}
              </div>

              {/* Countdown + Current Bid Bar */}
              <div className="grid grid-cols-1 gap-4 border border-[#14110e] bg-[#14110e] p-6 text-[#f7f3ec] sm:grid-cols-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#c99252]">
                    {countdown.isBeforeStart ? 'Opens In' : countdown.isEnded ? 'Status' : 'Time Remaining'}
                  </p>
                  {countdown.isEnded ? (
                    <p className="mt-2 text-2xl font-light tracking-widest">ENDED</p>
                  ) : (
                    <div className="mt-2 flex items-baseline gap-2 font-light tabular-nums">
                      <div><span className="text-2xl">{countdown.days}</span><span className="ml-0.5 text-[10px] text-stone-400">D</span></div>
                      <span className="text-stone-600">:</span>
                      <div><span className="text-2xl">{countdown.hours}</span><span className="ml-0.5 text-[10px] text-stone-400">H</span></div>
                      <span className="text-stone-600">:</span>
                      <div><span className="text-2xl">{countdown.minutes}</span><span className="ml-0.5 text-[10px] text-stone-400">M</span></div>
                      <span className="text-stone-600">:</span>
                      <div><span className="text-2xl">{countdown.seconds}</span><span className="ml-0.5 text-[10px] text-stone-400">S</span></div>
                    </div>
                  )}
                </div>

                <div className="sm:border-l sm:border-white/15 sm:pl-6">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-stone-400">
                    {auction.current_bid_cents > 0 ? 'Current Highest Bid' : 'Starting Bid'}
                  </p>
                  <p className="mt-1.5 text-3xl font-light tabular-nums text-white">
                    {formatEurFromCents(
                      auction.current_bid_cents > 0 ? auction.current_bid_cents : auction.starting_bid_cents,
                    )}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#c99252]">
                    {acceptedBids.length} {acceptedBids.length === 1 ? 'Bid' : 'Bids'} ·{' '}
                    {auction.reserve_price_cents === null
                      ? 'No Reserve'
                      : reserveMet
                        ? 'Reserve Met'
                        : 'Reserve Not Yet Met'}
                  </p>
                </div>
              </div>

              {/* Limit Auction Predefined Restrictions & Rules */}
              <div className="border border-stone-200 bg-white p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-stone-500">
                  Limit Auction Rules &amp; Restrictions
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-stone-100 bg-[#fbf9f6] p-3">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-stone-500">Min Step</p>
                    <p className="mt-1 text-sm font-medium tabular-nums">+{formatEurFromCents(auction.min_increment_cents)}</p>
                  </div>
                  <div className="border border-stone-100 bg-[#fbf9f6] p-3">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-stone-500">Max / Collector</p>
                    <p className="mt-1 text-sm font-medium tabular-nums">{auction.max_bids_per_bidder} Bids</p>
                  </div>
                  <div className="border border-stone-100 bg-[#fbf9f6] p-3">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-stone-500">Anti-Sniping</p>
                    <p className="mt-1 text-sm font-medium tabular-nums">+{auction.anti_snipe_minutes} Min</p>
                  </div>
                  <div className="border border-stone-100 bg-[#fbf9f6] p-3">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-stone-500">Access</p>
                    <p className="mt-1 text-sm font-medium">Account Only</p>
                  </div>
                </div>
                {auction.rules_text && (
                  <p className="mt-3 text-xs leading-relaxed text-stone-600">{auction.rules_text}</p>
                )}
              </div>

              {/* Registered Account Gate or Bid Placement Box */}
              {!user ? (
                <AuctionAuthGate onAuthenticated={() => void syncUser()} />
              ) : (
                <form onSubmit={handlePlaceBid} className="border border-stone-200 bg-white p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#c99252]">Signed In Collector</p>
                      <p className="text-sm font-medium text-[#14110e]">{user.name} ({user.email})</p>
                    </div>
                    <span className="border border-stone-200 bg-[#fbf9f6] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-stone-600 tabular-nums">
                      {Math.max(0, auction.max_bids_per_bidder - userBidCount)} of {auction.max_bids_per_bidder} Bids Left
                    </span>
                  </div>

                  <label htmlFor="bidAmountEur" className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-stone-500">
                    Your Bid (EUR · Minimum {formatEurFromCents(minNextBidCents)})
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-400">€</span>
                      <input
                        id="bidAmountEur"
                        type="number"
                        min={Math.round(minNextBidCents / 100)}
                        step={Math.max(50, Math.round(auction.min_increment_cents / 100))}
                        value={bidEurInput}
                        onChange={(e) => setBidEurInput(e.target.value)}
                        disabled={!isBiddingOpen || placingBid || userBidCount >= auction.max_bids_per_bidder}
                        className="w-full border border-stone-300 bg-white py-3 pl-8 pr-4 text-base font-medium tabular-nums text-[#14110e] outline-none focus:border-[#c99252]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!isBiddingOpen || placingBid || userBidCount >= auction.max_bids_per_bidder}
                      className="bg-[#14110e] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f7f3ec] transition hover:bg-[#c99252] hover:text-[#14110e] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {placingBid ? 'Recording…' : 'Place Bid'}
                    </button>
                  </div>

                  {bidError && (
                    <p className="mt-3 border-l-2 border-red-600 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
                      {bidError}
                    </p>
                  )}
                  {bidSuccess && (
                    <p className="mt-3 border-l-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-xs text-emerald-800" role="status">
                      {bidSuccess}
                    </p>
                  )}
                </form>
              )}

              {/* Public Anonymized Bid Ledger */}
              <div className="border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-stone-500">
                    Verified Bid History
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-stone-400">
                    {acceptedBids.length} {acceptedBids.length === 1 ? 'Entry' : 'Entries'}
                  </span>
                </div>
                {acceptedBids.length === 0 ? (
                  <p className="py-5 text-center text-xs text-stone-500">
                    No bids yet. Be the first registered collector to open at {formatEurFromCents(auction.starting_bid_cents)}.
                  </p>
                ) : (
                  <ul className="divide-y divide-stone-100">
                    {acceptedBids.slice(0, 10).map((b, i) => (
                      <li key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                        <div className="flex items-center gap-2.5">
                          <span className={`text-[10px] uppercase tracking-[0.16em] ${i === 0 ? 'font-semibold text-[#c99252]' : 'text-stone-400'}`}>
                            {i === 0 ? 'Leading' : `#${acceptedBids.length - i}`}
                          </span>
                          <span className="font-medium text-[#14110e]">{b.collector_code}</span>
                        </div>
                        <div className="flex items-center gap-4 tabular-nums">
                          <span className="text-xs text-stone-400">
                            {new Date(b.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="font-medium text-[#14110e]">{formatEurFromCents(b.amount_cents)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
