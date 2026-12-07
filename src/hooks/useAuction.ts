import { useCallback, useEffect, useState } from 'react'
import type { Auction, AuctionBid, CatalogPieceSummary } from '../types/Auction.types'
import {
  getFeaturedAuction,
  listAuctions,
  listBidsForAuction,
  loadCatalogPieces,
} from '../services/auction.service'

export interface CountdownParts {
  days: string
  hours: string
  minutes: string
  seconds: string
  isEnded: boolean
  isBeforeStart: boolean
  totalMs: number
}

const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0')

export function useCountdown(startsAt: string | null, endsAt: string | null): CountdownParts {
  const compute = useCallback((): CountdownParts => {
    if (!endsAt) {
      return { days: '00', hours: '00', minutes: '00', seconds: '00', isEnded: true, isBeforeStart: false, totalMs: 0 }
    }
    const now = Date.now()
    const startMs = startsAt ? new Date(startsAt).getTime() : 0
    const endMs = new Date(endsAt).getTime()
    const isBeforeStart = startMs > now
    const targetMs = isBeforeStart ? startMs : endMs
    const diff = Math.max(0, targetMs - now)
    const isEnded = !isBeforeStart && diff <= 0

    const days = Math.floor(diff / (24 * 60 * 60 * 1000))
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
    const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000))
    const seconds = Math.floor((diff % (60 * 1000)) / 1000)

    return {
      days: pad2(days),
      hours: pad2(hours),
      minutes: pad2(minutes),
      seconds: pad2(seconds),
      isEnded,
      isBeforeStart,
      totalMs: diff,
    }
  }, [startsAt, endsAt])

  const [parts, setParts] = useState<CountdownParts>(compute)

  useEffect(() => {
    setParts(compute())
    const timer = window.setInterval(() => setParts(compute()), 1000)
    return () => window.clearInterval(timer)
  }, [compute])

  return parts
}

export function useFeaturedAuction() {
  const [auction, setAuction] = useState<Auction | null>(null)
  const [bids, setBids] = useState<AuctionBid[]>([])
  const [piece, setPiece] = useState<CatalogPieceSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    const [{ auction: feat }, pieces] = await Promise.all([
      getFeaturedAuction(),
      loadCatalogPieces(),
    ])
    setAuction(feat)
    if (feat) {
      const matched = pieces.find((p) => p.id === feat.piece_id) ?? null
      setPiece(matched)
      const fetchedBids = await listBidsForAuction(feat.id)
      setBids(fetchedBids)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { auction, bids, piece, isLoading, refresh }
}

export function useAdminAuctions() {
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [pieces, setPieces] = useState<CatalogPieceSummary[]>([])
  const [bids, setBids] = useState<AuctionBid[]>([])
  const [fromFallback, setFromFallback] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    const [res, catalog] = await Promise.all([listAuctions(), loadCatalogPieces()])
    setAuctions(res.auctions)
    setFromFallback(res.fromFallback)
    setPieces(catalog)
    const active = res.auctions.find((a) => a.show_on_homepage) ?? res.auctions[0] ?? null
    if (active) {
      const loadedBids = await listBidsForAuction(active.id)
      setBids(loadedBids)
    } else {
      setBids([])
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { auctions, pieces, bids, fromFallback, isLoading, refresh }
}
