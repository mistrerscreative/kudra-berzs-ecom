import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminAuctions, useCountdown } from '../../hooks/useAuction'
import {
  convertWinningBidToOrder,
  findConvertedOrdersForAuction,
  formatEurFromCents,
  saveAuction,
  updateBidStatus,
  type ConvertedAuctionOrderRef,
} from '../../services/auction.service'
import type { AuctionBid, AuctionStatus } from '../../types/Auction.types'

function toLocalDateTimeValue(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const AuctionsPage = () => {
  const { auctions, pieces, bids, fromFallback, isLoading, refresh } = useAdminAuctions()
  const activeAuction = useMemo(
    () => auctions.find((a) => a.show_on_homepage) ?? auctions[0] ?? null,
    [auctions],
  )
  const countdown = useCountdown(activeAuction?.starts_at ?? null, activeAuction?.ends_at ?? null)

  const [pieceId, setPieceId] = useState('ceiling-xl')
  const [title, setTitle] = useState('Winter 2026 Limit Auction · Lot III')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<AuctionStatus>('live')
  const [showOnHomepage, setShowOnHomepage] = useState(true)
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [startingBidEur, setStartingBidEur] = useState('3800')
  const [reserveEur, setReserveEur] = useState('4500')
  const [minStepEur, setMinStepEur] = useState('200')
  const [maxBidsPerBidder, setMaxBidsPerBidder] = useState('5')
  const [maxTotalBids, setMaxTotalBids] = useState('40')
  const [antiSnipeMinutes, setAntiSnipeMinutes] = useState('5')
  const [rulesText, setRulesText] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [convertedOrders, setConvertedOrders] = useState<Record<string, ConvertedAuctionOrderRef>>({})
  const [convertingBidId, setConvertingBidId] = useState<string | null>(null)
  const [endAuctionOnConvert, setEndAuctionOnConvert] = useState(true)
  const [orderNotice, setOrderNotice] = useState<{
    type: 'ok' | 'err'
    text: string
    orderRef?: ConvertedAuctionOrderRef
  } | null>(null)

  useEffect(() => {
    if (!activeAuction) return
    setPieceId(activeAuction.piece_id)
    setTitle(activeAuction.title)
    setDescription(activeAuction.description)
    setStatus(activeAuction.status)
    setShowOnHomepage(activeAuction.show_on_homepage)
    setStartsAt(toLocalDateTimeValue(activeAuction.starts_at))
    setEndsAt(toLocalDateTimeValue(activeAuction.ends_at))
    setStartingBidEur(String(Math.round(activeAuction.starting_bid_cents / 100)))
    setReserveEur(activeAuction.reserve_price_cents !== null ? String(Math.round(activeAuction.reserve_price_cents / 100)) : '')
    setMinStepEur(String(Math.round(activeAuction.min_increment_cents / 100)))
    setMaxBidsPerBidder(String(activeAuction.max_bids_per_bidder))
    setMaxTotalBids(activeAuction.max_total_bids !== null ? String(activeAuction.max_total_bids) : '')
    setAntiSnipeMinutes(String(activeAuction.anti_snipe_minutes))
    setRulesText(activeAuction.rules_text)
    findConvertedOrdersForAuction(activeAuction.id)
      .then(setConvertedOrders)
      .catch(() => setConvertedOrders({}))
  }, [activeAuction])

  const highestAcceptedBid = useMemo(() => {
    const accepted = bids.filter((b) => b.status === 'accepted')
    if (accepted.length === 0) return null
    return accepted.reduce((best, cur) => (cur.amount_cents > best.amount_cents ? cur : best), accepted[0])
  }, [bids])

  const handleConvertBid = async (bid: AuctionBid) => {
    if (!activeAuction) return
    setConvertingBidId(bid.id)
    setOrderNotice(null)
    try {
      const order = await convertWinningBidToOrder(activeAuction, bid, {
        endAuction: endAuctionOnConvert,
      })
      const ref: ConvertedAuctionOrderRef = { orderId: order.id, orderNumber: order.order_number }
      setConvertedOrders((prev) => ({ ...prev, [bid.id]: ref }))
      await refresh()
      setOrderNotice({
        type: 'ok',
        text: `Converted ${bid.bidder_name}'s winning bid (${formatEurFromCents(bid.amount_cents)}) into Order ${order.order_number}.`,
        orderRef: ref,
      })
    } catch (err) {
      setOrderNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not convert winning bid into an Admin Order.',
      })
    } finally {
      setConvertingBidId(null)
    }
  }

  const selectedPiece = useMemo(
    () => pieces.find((p) => p.id === pieceId) ?? null,
    [pieces, pieceId],
  )

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      const pieceName = selectedPiece?.name ?? activeAuction?.piece_name ?? 'Vidzeme Canopy Hanging Light · III'
      const pieceSubtitle = selectedPiece?.subtitle ?? activeAuction?.piece_subtitle ?? ''
      const pieceImage = selectedPiece?.image ?? activeAuction?.piece_image ?? 'images/branch-ceiling-xl-edison.jpg'
      const pieceDimensions = selectedPiece?.dimensions ?? activeAuction?.piece_dimensions ?? ''
      const pieceSerial = selectedPiece?.serial ?? activeAuction?.piece_serial ?? ''

      const res = await saveAuction({
        id: activeAuction?.id,
        piece_id: pieceId,
        piece_name: pieceName,
        piece_subtitle: pieceSubtitle,
        piece_image: pieceImage,
        piece_dimensions: pieceDimensions,
        piece_serial: pieceSerial,
        title: title.trim() || `Limit Auction · ${pieceName}`,
        description: description.trim(),
        status,
        show_on_homepage: showOnHomepage,
        starts_at: startsAt ? new Date(startsAt).toISOString() : new Date().toISOString(),
        ends_at: endsAt ? new Date(endsAt).toISOString() : new Date(Date.now() + 5 * 86400000).toISOString(),
        starting_bid_cents: Math.max(100, Math.round(Number(startingBidEur || '3800') * 100)),
        reserve_price_cents: reserveEur.trim() ? Math.round(Number(reserveEur) * 100) : null,
        min_increment_cents: Math.max(100, Math.round(Number(minStepEur || '200') * 100)),
        max_bids_per_bidder: Math.max(1, Math.round(Number(maxBidsPerBidder || '5'))),
        max_total_bids: maxTotalBids.trim() ? Math.max(1, Math.round(Number(maxTotalBids))) : null,
        anti_snipe_minutes: Math.max(0, Math.round(Number(antiSnipeMinutes || '5'))),
        require_account: true,
        rules_text: rulesText.trim(),
      })

      setFeedback(
        res.fromFallback
          ? 'Saved locally for preview. Run supabase/migrations/043_limit_auctions.sql in Supabase to sync across all visitors.'
          : 'Limit Auction updated and synced to the main page banner.',
      )
      await refresh()
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to save auction settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">Store · Single Featured Lot</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">Limit Auction Manager</h1>
          <p className="mt-0.5 text-sm text-stone-500">
            Assign 1 product to a time-limited auction with bidding restrictions and publish its live countdown banner to the main page.
          </p>
        </div>
        <a
          href="/auction"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium uppercase tracking-wider text-stone-800 hover:border-stone-900"
        >
          Open Live Auction Room ↗
        </a>
      </div>

      {fromFallback && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: apply <code className="font-mono font-semibold">supabase/migrations/043_limit_auctions.sql</code> in your Supabase SQL editor to persist live Limit Auction settings and registered collector bids across all visitors.
        </div>
      )}

      {orderNotice && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            orderNotice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{orderNotice.text}</span>
          {orderNotice.orderRef && (
            <Link
              to={`/admin/orders/${orderNotice.orderRef.orderId}`}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Open Order {orderNotice.orderRef.orderNumber} →
            </Link>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
          Loading auction configuration…
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Single Featured Product & Limit Rules Form */}
          <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <h2 className="text-base font-semibold text-stone-900">1. Select Product &amp; Banner Visibility</h2>
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={showOnHomepage}
                  onChange={(e) => setShowOnHomepage(e.target.checked)}
                  className="h-4 w-4 accent-amber-700"
                />
                Show Banner on Main Page
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="adminAuctionPiece" className="mb-1 block text-xs font-medium text-stone-600">
                  Featured 1-of-1 Product
                </label>
                <select
                  id="adminAuctionPiece"
                  value={pieceId}
                  onChange={(e) => setPieceId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-700"
                >
                  {pieces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.serial || p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="adminAuctionStatus" className="mb-1 block text-xs font-medium text-stone-600">
                  Auction Status
                </label>
                <select
                  id="adminAuctionStatus"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AuctionStatus)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-700"
                >
                  <option value="live">Live</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="ended">Ended</option>
                </select>
              </div>
            </div>

            {selectedPiece && (
              <div className="flex items-center gap-4 rounded-xl border border-stone-200 bg-stone-50 p-3">
                <img
                  src={`/${selectedPiece.image}`}
                  alt={selectedPiece.name}
                  className="h-16 w-20 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900">{selectedPiece.name}</p>
                  <p className="truncate text-xs text-stone-500">{selectedPiece.dimensions} · {selectedPiece.serial}</p>
                  <p className="mt-0.5 text-xs text-amber-800">Catalog list reference: €{selectedPiece.priceEur.toLocaleString('en-IE')}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="adminAuctionTitle" className="mb-1 block text-xs font-medium text-stone-600">
                  Auction Lot Title
                </label>
                <input
                  id="adminAuctionTitle"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-700"
                />
              </div>
              <div className="flex items-end">
                <span className="inline-flex w-full items-center justify-center rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-600">
                  Bidder Access: Registered Account Required
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="adminStartsAt" className="mb-1 block text-xs font-medium text-stone-600">Start Date &amp; Time</label>
                <input
                  id="adminStartsAt"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-700"
                />
              </div>
              <div>
                <label htmlFor="adminEndsAt" className="mb-1 block text-xs font-medium text-stone-600">End Date &amp; Time (Timer)</label>
                <input
                  id="adminEndsAt"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-700"
                />
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4">
              <h3 className="mb-3 text-sm font-semibold text-stone-900">2. Limit Auction Restrictions &amp; Pricing Rules</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="adminStartBid" className="mb-1 block text-xs text-stone-600">Starting Bid (€)</label>
                  <input id="adminStartBid" type="number" min={1} value={startingBidEur} onChange={(e) => setStartingBidEur(e.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label htmlFor="adminReserve" className="mb-1 block text-xs text-stone-600">Reserve Price (€)</label>
                  <input id="adminReserve" type="number" min={0} value={reserveEur} onChange={(e) => setReserveEur(e.target.value)} placeholder="Optional" className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label htmlFor="adminStep" className="mb-1 block text-xs text-stone-600">Min Bid Step (€)</label>
                  <input id="adminStep" type="number" min={10} value={minStepEur} onChange={(e) => setMinStepEur(e.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label htmlFor="adminMaxPerUser" className="mb-1 block text-xs text-stone-600">Max Bids / Collector</label>
                  <input id="adminMaxPerUser" type="number" min={1} value={maxBidsPerBidder} onChange={(e) => setMaxBidsPerBidder(e.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label htmlFor="adminMaxTotal" className="mb-1 block text-xs text-stone-600">Max Total Bids</label>
                  <input id="adminMaxTotal" type="number" min={1} value={maxTotalBids} onChange={(e) => setMaxTotalBids(e.target.value)} placeholder="Unlimited" className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label htmlFor="adminAntiSnipe" className="mb-1 block text-xs text-stone-600">Anti-Sniping (+min)</label>
                  <input id="adminAntiSnipe" type="number" min={0} value={antiSnipeMinutes} onChange={(e) => setAntiSnipeMinutes(e.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="adminRules" className="mb-1 block text-xs font-medium text-stone-600">Published Auction Rules Summary</label>
              <textarea
                id="adminRules"
                rows={3}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-700"
              />
            </div>

            {feedback && (
              <p className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-stone-900 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-amber-800 disabled:opacity-50"
            >
              {saving ? 'Saving Auction…' : 'Save & Publish Limit Auction Banner'}
            </button>
          </form>

          {/* Right: Live Status & Registered Collector Bids Ledger */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-stone-800 bg-stone-950 p-6 text-stone-100">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-400">Live Banner Preview Status</p>
              <p className="mt-2 text-lg font-medium">{selectedPiece?.name ?? activeAuction?.piece_name}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-stone-400">Timer Remaining</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums">
                    {countdown.days}d : {countdown.hours}h : {countdown.minutes}m : {countdown.seconds}s
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-stone-400">Highest Bid</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums">
                    {activeAuction
                      ? formatEurFromCents(
                          activeAuction.current_bid_cents > 0
                            ? activeAuction.current_bid_cents
                            : activeAuction.starting_bid_cents,
                        )
                      : '—'}
                  </p>
                </div>
              </div>
            </div>

            {highestAcceptedBid && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-800">
                      Current Winning Bid
                    </p>
                    <p className="mt-1 text-base font-semibold text-stone-900">
                      {highestAcceptedBid.bidder_name}{' '}
                      <span className="text-xs font-normal text-stone-500">({highestAcceptedBid.collector_code})</span>
                    </p>
                    <p className="text-xs text-stone-600">{highestAcceptedBid.bidder_email}</p>
                  </div>
                  <p className="text-xl font-bold tabular-nums text-stone-900">
                    {formatEurFromCents(highestAcceptedBid.amount_cents)}
                  </p>
                </div>

                {convertedOrders[highestAcceptedBid.id] ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                    <span>Converted to Admin Order <strong>{convertedOrders[highestAcceptedBid.id].orderNumber}</strong></span>
                    <Link
                      to={`/admin/orders/${convertedOrders[highestAcceptedBid.id].orderId}`}
                      className="font-semibold underline underline-offset-2 hover:text-emerald-950"
                    >
                      Open Order →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={endAuctionOnConvert}
                        onChange={(e) => setEndAuctionOnConvert(e.target.checked)}
                        className="h-4 w-4 accent-amber-700"
                      />
                      Also mark auction as Ended &amp; hide homepage banner
                    </label>
                    <button
                      type="button"
                      disabled={convertingBidId === highestAcceptedBid.id}
                      onClick={() => handleConvertBid(highestAcceptedBid)}
                      className="w-full rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-amber-800 disabled:opacity-50"
                    >
                      {convertingBidId === highestAcceptedBid.id
                        ? 'Creating Admin Order…'
                        : 'Convert Winning Bid to Admin Order'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-3">
                <h2 className="text-sm font-semibold text-stone-900">Collector Bids Ledger</h2>
                <span className="text-xs text-stone-500">{bids.length} total</span>
              </div>

              {bids.length === 0 ? (
                <p className="py-8 text-center text-xs text-stone-500">
                  No registered collector bids submitted yet.
                </p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {bids.map((b) => {
                    const orderRef = convertedOrders[b.id]
                    return (
                      <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-stone-900">
                            {b.bidder_name} <span className="text-xs font-normal text-stone-400">({b.collector_code})</span>
                          </p>
                          <p className="truncate text-xs text-stone-500">{b.bidder_email}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold tabular-nums text-stone-900">
                            {formatEurFromCents(b.amount_cents)}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateBidStatus(b.id, b.auction_id, b.status === 'accepted' ? 'rejected' : 'accepted')
                              await refresh()
                            }}
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                              b.status === 'accepted'
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-red-100 hover:text-red-700'
                                : 'bg-red-100 text-red-700 hover:bg-emerald-100 hover:text-emerald-800'
                            }`}
                          >
                            {b.status === 'accepted' ? 'Accepted' : 'Rejected'}
                          </button>
                          {orderRef ? (
                            <Link
                              to={`/admin/orders/${orderRef.orderId}`}
                              className="rounded-md bg-stone-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-stone-700"
                            >
                              {orderRef.orderNumber} →
                            </Link>
                          ) : b.status === 'accepted' ? (
                            <button
                              type="button"
                              disabled={convertingBidId === b.id}
                              onClick={() => handleConvertBid(b)}
                              className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                            >
                              {convertingBidId === b.id ? 'Creating…' : 'To Order'}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
