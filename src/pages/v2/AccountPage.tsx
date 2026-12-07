import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'
import { ProfileTab } from '../../components/account/ProfileTab'
import { DeliveryTab } from '../../components/account/DeliveryTab'
import { OrderCard } from '../../components/account/OrderCard'
import { LibraryTab } from '../../components/account/LibraryTab'
import { AuctionBidsTab } from '../../components/account/AuctionBidsTab'
import { ReviewsTab } from '../../components/account/ReviewsTab'
import { OrlumHeader } from '../../components/layout/OrlumHeader'
import type { Purchase } from '../../types/Purchase.types'
import type { Review } from '../../types/Review.types'
import type { UserAuctionBid } from '../../types/Auction.types'
import { AuthGate } from '../../components/account/AuthGate'
import { getPurchasesByEmail } from '../../services/purchases.service'
import { listUserAuctionBids } from '../../services/auction.service'
import { getCustomerReviewsByEmail } from '../../services/reviews.service'

type Tab = 'orders' | 'bids' | 'reviews' | 'purchases' | 'library' | 'profile' | 'delivery'

const TAB_KEYS: { key: Tab; labelKey: string; fallbackLabel?: string; icon: string }[] = [
  { key: 'orders', labelKey: 'accountPage.myOrders', icon: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z' },
  { key: 'bids', labelKey: 'accountPage.auctionBids', fallbackLabel: 'Auction Bids', icon: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
  { key: 'reviews', labelKey: 'accountPage.myReviews', fallbackLabel: 'My Reviews', icon: 'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z' },
  { key: 'purchases', labelKey: 'account.purchases', icon: 'M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z' },
  { key: 'library', labelKey: 'accountPage.myLibrary', icon: 'm2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z' },
  { key: 'profile', labelKey: 'accountPage.profile', icon: 'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z' },
  { key: 'delivery', labelKey: 'accountPage.delivery', icon: 'M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12' },
]

/* ─── Purchase status pipeline ─── */

const PURCHASE_STEPS = ['pending', 'contacted', 'confirmed', 'completed'] as const

function PurchaseStatusTracker({ status, t: tFn }: { status: string; t: (key: string) => string }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2.5 py-2">
        <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </div>
        <span className="text-[11px] font-sans tracking-[0.1em] uppercase text-red-500">{tFn('purchaseStatus.cancelled')}</span>
      </div>
    )
  }

  const STATUS_LABELS: Record<string, string> = {
    pending: tFn('purchaseStatus.pending'),
    contacted: tFn('purchaseStatus.contacted'),
    confirmed: tFn('purchaseStatus.confirmed'),
    completed: tFn('purchaseStatus.completed'),
  }

  const currentIdx = PURCHASE_STEPS.indexOf(status as typeof PURCHASE_STEPS[number])

  return (
    <div className="flex items-start gap-0">
      {PURCHASE_STEPS.map((s, i) => {
        const isReached = i <= currentIdx
        const isCurrent = i === currentIdx
        const isLast = i === PURCHASE_STEPS.length - 1

        return (
          <div key={s} className="flex items-start flex-1 min-w-0">
            <div className="flex flex-col items-center w-full">
              <div className="flex items-center w-full">
                {i > 0 && (
                  <div className={`flex-1 h-[2px] ${isReached ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'}`} />
                )}
                {i === 0 && <div className="flex-1" />}
                <div
                  className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-[#1F1F1F] ring-[3px] ring-[#1F1F1F]/10'
                      : isReached
                        ? 'bg-[#1F1F1F]'
                        : 'bg-[#EDEAE5] border border-[#E5E2DC]'
                  }`}
                >
                  {isReached ? (
                    <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#C4C0BA]" />
                  )}
                </div>
                {!isLast && (
                  <div className={`flex-1 h-[2px] ${i < currentIdx ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'}`} />
                )}
                {isLast && <div className="flex-1" />}
              </div>
              <span
                className={`mt-2 text-[9px] sm:text-[10px] font-sans tracking-[0.1em] uppercase text-center leading-tight ${
                  isCurrent ? 'text-[#1F1F1F] font-medium' : isReached ? 'text-[#8A8582]' : 'text-[#C4C0BA]'
                }`}
              >
                {STATUS_LABELS[s]}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const PURCHASE_STATUS_META: Record<string, { color: string; dot: string; icon: string; descKey: string }> = {
  pending: { color: 'text-[#8A8582]', dot: 'bg-[#8A8582]', icon: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', descKey: 'accountPage.requestReceived' },
  contacted: { color: 'text-blue-600', dot: 'bg-blue-500', icon: 'M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z', descKey: 'accountPage.weContactedYou' },
  confirmed: { color: 'text-indigo-600', dot: 'bg-indigo-500', icon: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', descKey: 'accountPage.purchaseConfirmed' },
  completed: { color: 'text-emerald-600', dot: 'bg-emerald-500', icon: 'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z', descKey: 'accountPage.purchaseFulfilled' },
  cancelled: { color: 'text-red-500', dot: 'bg-red-400', icon: 'M6 18 18 6M6 6l12 12', descKey: 'accountPage.purchaseCancelled' },
}

function PurchaseCard({ purchase, t: tFn }: { purchase: Purchase; t: (key: string) => string }) {
  const meta = PURCHASE_STATUS_META[purchase.status] ?? PURCHASE_STATUS_META.pending
  const statusLabel = tFn(`purchaseStatus.${purchase.status}` as 'purchaseStatus.pending')
  const date = new Date(purchase.created_at)
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  let timeAgo: string
  if (diffDays === 0) timeAgo = tFn('time.today')
  else if (diffDays === 1) timeAgo = tFn('time.yesterday')
  else if (diffDays < 7) timeAgo = tFn('time.daysAgo').replace('{{count}}', String(diffDays))
  else if (diffDays < 30) timeAgo = tFn('time.weeksAgo').replace('{{count}}', String(Math.floor(diffDays / 7)))
  else if (diffDays < 365) timeAgo = tFn('time.monthsAgo').replace('{{count}}', String(Math.floor(diffDays / 30)))
  else timeAgo = tFn('time.yearsAgo').replace('{{count}}', String(Math.floor(diffDays / 365)))

  return (
    <div className="border border-[#E5E2DC] bg-white overflow-hidden">
      <div className={`h-[3px] ${meta.dot}`} />
      <div className="px-5 sm:px-6 pt-5 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              to={`/v2/products/${purchase.product_slug}`}
              className="font-serif text-base sm:text-lg text-[#1F1F1F] hover:underline decoration-[#E5E2DC] underline-offset-4"
            >
              {purchase.product_name}
            </Link>
            <p className="font-serif text-xl sm:text-2xl text-[#1F1F1F] mt-1">{purchase.product_price}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] font-sans tracking-[0.1em] text-[#8A8582]">{formattedDate}</p>
            <p className="text-[10px] text-[#C4C0BA] mt-0.5">{timeAgo}</p>
          </div>
        </div>
      </div>
      <div className="px-5 sm:px-6 pb-5">
        <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">{tFn('accountPage.status')}</p>
        <PurchaseStatusTracker status={purchase.status} t={tFn} />
        <div className="mt-3 flex items-center gap-2">
          <svg className={`w-3.5 h-3.5 shrink-0 ${meta.color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d={meta.icon} />
          </svg>
          <p className={`text-[11px] font-sans ${meta.color}`}>{tFn(meta.descKey)}</p>
        </div>
      </div>
      {purchase.message && (
        <div className="mx-5 sm:mx-6 mb-5 border-l-2 border-[#E5E2DC] pl-3 py-2 bg-[#FAFAF8] pr-3 rounded-r">
          <p className="text-[9px] font-sans tracking-[0.15em] uppercase text-[#C4C0BA] mb-1">{tFn('accountPage.yourMessage')}</p>
          <p className="text-[12px] font-serif text-[#1F1F1F]/60 italic leading-relaxed">
            &ldquo;{purchase.message}&rdquo;
          </p>
        </div>
      )}
      <div className="border-t border-[#E5E2DC]/60 px-5 sm:px-6 py-3 bg-[#FAFAF8]">
        <div className="flex items-center justify-between text-[10px] text-[#C4C0BA]">
          <span>{tFn('accountPage.ref')}: {purchase.id.slice(0, 8).toUpperCase()}</span>
          <span className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
            <span className={meta.color}>{statusLabel}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

export const AccountPage = () => {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const initialAuthTab = searchParams.get('mode') === 'register' ? 'register' : 'signin'
  const requestedTab = searchParams.get('tab') as Tab | null
  const validTabs: Tab[] = ['orders', 'bids', 'reviews', 'purchases', 'library', 'profile', 'delivery']
  const { user, isCustomer, isLoading: authLoading, initialize, logout } = useAuthStore()
  const { orders, statusHistory, isLoading, client } = useCustomerStore()
  const [activeTab, setActiveTab] = useState<Tab>(
    requestedTab && validTabs.includes(requestedTab) ? requestedTab : 'orders',
  )
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [purchasesLoading, setPurchasesLoading] = useState(false)
  const [auctionBids, setAuctionBids] = useState<UserAuctionBid[]>([])
  const [bidsLoading, setBidsLoading] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)

  useEffect(() => {
    if (!user) initialize()
  }, [user, initialize])

  useEffect(() => {
    if (!client?.email) return
    setPurchasesLoading(true)
    getPurchasesByEmail(client.email)
      .then(setPurchases)
      .catch(() => setPurchases([]))
      .finally(() => setPurchasesLoading(false))
  }, [client?.email])

  useEffect(() => {
    if (!user?.id) return
    setBidsLoading(true)
    listUserAuctionBids(user.id)
      .then(setAuctionBids)
      .catch(() => setAuctionBids([]))
      .finally(() => setBidsLoading(false))
  }, [user?.id])

  useEffect(() => {
    const email = client?.email || user?.email
    if (!email) return
    setReviewsLoading(true)
    getCustomerReviewsByEmail(email)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false))
  }, [client?.email, user?.email])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#fbf9f6]">
        <OrlumHeader activePage="account" isSignedIn={false} />
        <div className="flex items-center justify-center py-36">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
        </div>
      </div>
    )
  }

  if (!user || !isCustomer) {
    return (
      <div className="min-h-screen bg-[#fbf9f6]">
        <OrlumHeader activePage="account" isSignedIn={false} />
        <div className="max-w-md mx-auto px-6 py-14 md:py-20">
          <div className="text-center mb-10">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3">{t('accountPage.myAccount')}</p>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-2">
              {t('accountPage.welcome')}
            </h1>
            <p className="font-serif text-sm text-[#8A8582]">{t('accountPage.signInPrompt')}</p>
          </div>
          <div className="border border-[#E5E2DC] bg-white p-6 md:p-8">
            <AuthGate initialTab={initialAuthTab} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf9f6]">
      <OrlumHeader
        activePage="account"
        isSignedIn={true}
        userEmail={user.email}
        onSignOut={async () => { await logout() }}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2">{t('accountPage.myAccount')}</p>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F]">
              {t('accountPage.welcomeName', { name: client?.full_name || user.name || 'Collector' })}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/auction"
              className="border border-[#1F1F1F] bg-[#1F1F1F] px-5 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-white hover:bg-[#333] transition-colors"
            >
              Limit Auction →
            </a>
            <button
              onClick={async () => { await logout(); }}
              className="border border-[#E5E2DC] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] hover:border-[#1F1F1F] hover:text-[#1F1F1F] transition-colors"
            >
              {t('accountPage.signOut')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 md:gap-12">
          <nav className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {TAB_KEYS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 px-4 py-3 text-left text-sm font-sans whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? 'bg-[#1F1F1F] text-white'
                    : 'text-[#8A8582] hover:text-[#1F1F1F] hover:bg-[#EDEAE5]/50'
                }`}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                </svg>
                {tab.fallbackLabel ?? t(tab.labelKey)}
                {tab.key === 'orders' && orders.length > 0 && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-[#EDEAE5]'}`}>
                    {orders.length}
                  </span>
                )}
                {tab.key === 'bids' && auctionBids.length > 0 && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-[#EDEAE5]'}`}>
                    {auctionBids.length}
                  </span>
                )}
                {tab.key === 'reviews' && reviews.length > 0 && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-[#EDEAE5]'}`}>
                    {reviews.length}
                  </span>
                )}
                {tab.key === 'purchases' && purchases.length > 0 && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-[#EDEAE5]'}`}>
                    {purchases.length}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="min-h-[400px]">
            {activeTab === 'orders' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('accountPage.myOrders')}</h2>
                {isLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16 border border-[#E5E2DC]">
                    <svg className="w-8 h-8 mx-auto text-[#8A8582] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                    </svg>
                    <p className="font-serif text-sm text-[#1F1F1F] mb-1">{t('accountPage.noOrdersYet')}</p>
                    <p className="text-[11px] text-[#8A8582] mb-6">{t('accountPage.ordersAppearHere')}</p>
                    <a
                      href="/collections.html"
                      className="inline-block border border-[#E5E2DC] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
                    >
                      Explore Vault Collection
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        statusHistory={statusHistory.filter((h) => h.order_id === order.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bids' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">
                  My Auction Bids
                </h2>
                <AuctionBidsTab bids={auctionBids} loading={bidsLoading} />
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">
                  My Reviews
                </h2>
                <ReviewsTab
                  reviews={reviews}
                  loading={reviewsLoading}
                  customerName={client?.full_name || user.name || 'Collector'}
                  customerEmail={client?.email || user.email}
                  customerPhone={client?.phone || user.phone || null}
                  country={client?.country || null}
                  orders={orders}
                  purchases={purchases}
                  onReviewCreated={(created) => setReviews((prev) => [created, ...prev])}
                />
              </div>
            )}

            {activeTab === 'purchases' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('accountPage.myPurchases')}</h2>
                {purchasesLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1F1F1F] border-t-transparent" />
                  </div>
                ) : purchases.length === 0 ? (
                  <div className="text-center py-16 border border-[#E5E2DC]">
                    <svg className="w-8 h-8 mx-auto text-[#8A8582] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                    <p className="font-serif text-sm text-[#1F1F1F] mb-1">{t('accountPage.noPurchasesYet')}</p>
                    <p className="text-[11px] text-[#8A8582] mb-6">{t('accountPage.purchasesAppearHere')}</p>
                    <a
                      href="/collections.html"
                      className="inline-block border border-[#E5E2DC] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
                    >
                      {t('accountPage.browseCollection')}
                    </a>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {purchases.map((purchase) => (
                      <PurchaseCard key={purchase.id} purchase={purchase} t={t} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'library' && client && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('accountPage.myDesignLibrary')}</h2>
                <LibraryTab clientId={client.id} />
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('accountPage.profile')}</h2>
                <div className="border border-[#E5E2DC] bg-white">
                  <ProfileTab />
                </div>
              </div>
            )}

            {activeTab === 'delivery' && (
              <div>
                <h2 className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-6">{t('accountPage.deliveryAddress')}</h2>
                <div className="border border-[#E5E2DC] bg-white">
                  <DeliveryTab />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
