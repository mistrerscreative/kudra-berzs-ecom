import { useState } from 'react'
import type { OrderStatus, OrderStatusHistoryEntry } from '../../types/Order.types'
import type { CustomerOrder } from '../../types/Customer.types'
import { formatPrice, formatDate, formatStatusLabel } from '../../utils/formatters'

const STATUS_COLORS: Record<OrderStatus, string> = {
  new: 'bg-[#F8F7F4] text-[#1F1F1F] border-[#E5E2DC]',
  awaiting_price: 'bg-[#F8F7F4] text-[#8A8582] border-[#E5E2DC]',
  price_sent: 'bg-[#F8F7F4] text-[#1F1F1F] border-[#E5E2DC]',
  order_confirmed: 'bg-[#1F1F1F] text-white border-[#1F1F1F]',
  awaiting_payment: 'bg-[#F8F7F4] text-[#8A8582] border-[#E5E2DC]',
  in_production: 'bg-[#1F1F1F] text-white border-[#1F1F1F]',
  awaiting_shipping: 'bg-[#F8F7F4] text-[#1F1F1F] border-[#E5E2DC]',
  shipped: 'bg-[#1F1F1F] text-white border-[#1F1F1F]',
  received: 'bg-[#1F1F1F] text-white border-[#1F1F1F]',
  problem: 'bg-red-50 text-red-700 border-red-200',
}

const STATUS_DOT_COLORS: Record<OrderStatus, string> = {
  new: 'bg-[#8A8582]',
  awaiting_price: 'bg-[#8A8582]',
  price_sent: 'bg-[#8A8582]',
  order_confirmed: 'bg-[#1F1F1F]',
  awaiting_payment: 'bg-[#8A8582]',
  in_production: 'bg-[#1F1F1F]',
  awaiting_shipping: 'bg-[#8A8582]',
  shipped: 'bg-[#1F1F1F]',
  received: 'bg-[#1F1F1F]',
  problem: 'bg-red-500',
}

/* ─── Order status pipeline (customer-friendly grouped stages) ─── */
const ORDER_STAGES: { key: string; label: string; shortLabel: string; statuses: OrderStatus[]; description: string }[] = [
  { key: 'submitted', label: 'Submitted', shortLabel: 'Submitted', statuses: ['new', 'awaiting_price'], description: 'Your order has been received' },
  { key: 'quoted', label: 'Price Quoted', shortLabel: 'Quoted', statuses: ['price_sent'], description: 'A price has been sent to you' },
  { key: 'confirmed', label: 'Confirmed', shortLabel: 'Confirmed', statuses: ['order_confirmed', 'awaiting_payment'], description: 'Your order is confirmed' },
  { key: 'production', label: 'In Production', shortLabel: 'Production', statuses: ['in_production', 'awaiting_shipping'], description: 'Your chest is being crafted' },
  { key: 'delivered', label: 'Delivered', shortLabel: 'Delivered', statuses: ['shipped', 'received'], description: 'Your chest is on its way or received' },
]

function getStageAccentColor(status: OrderStatus): string {
  if (status === 'problem') return 'bg-red-400'
  const idx = ORDER_STAGES.findIndex((s) => s.statuses.includes(status))
  if (idx <= 1) return 'bg-[#8A8582]'
  return 'bg-[#1F1F1F]'
}

function OrderStatusProgress({ status }: { status: OrderStatus }) {
  if (status === 'problem') {
    return (
      <div className="flex items-center gap-2.5 py-2">
        <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
        </div>
        <div>
          <span className="text-[11px] font-sans tracking-[0.1em] uppercase text-red-600 font-medium">Issue Reported</span>
          <p className="text-[10px] text-red-500/70 mt-0.5">Our team is looking into it</p>
        </div>
      </div>
    )
  }

  const currentStageIdx = ORDER_STAGES.findIndex((s) => s.statuses.includes(status))
  const currentStage = ORDER_STAGES[currentStageIdx]

  return (
    <div>
      {/* Progress bar */}
      <div className="flex items-start gap-0">
        {ORDER_STAGES.map((stage, i) => {
          const isReached = i <= currentStageIdx
          const isCurrent = i === currentStageIdx
          const isLast = i === ORDER_STAGES.length - 1

          return (
            <div key={stage.key} className="flex items-start flex-1 min-w-0">
              <div className="flex flex-col items-center w-full">
                {/* Circle + connecting line */}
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
                    <div className={`flex-1 h-[2px] ${i < currentStageIdx ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'}`} />
                  )}
                  {isLast && <div className="flex-1" />}
                </div>

                {/* Label */}
                <span
                  className={`mt-2 text-[8px] sm:text-[9px] font-sans tracking-[0.08em] uppercase text-center leading-tight px-0.5 ${
                    isCurrent ? 'text-[#1F1F1F] font-medium' : isReached ? 'text-[#8A8582]' : 'text-[#C4C0BA]'
                  }`}
                >
                  {stage.shortLabel}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Current status description */}
      {currentStage && (
        <p className="mt-3 text-[11px] font-sans text-[#8A8582]">{currentStage.description}</p>
      )}
    </div>
  )
}

interface OrderCardProps {
  order: CustomerOrder
  statusHistory: OrderStatusHistoryEntry[]
}

export function OrderCard({ order, statusHistory }: OrderCardProps) {
  const hasPrice = order.quoted_price !== null
  const [lightboxOpen, setLightboxOpen] = useState(false)

  return (
    <div className="border border-[#E5E2DC] bg-white overflow-hidden">
      {/* Status accent bar */}
      <div className={`h-[3px] ${getStageAccentColor(order.status)}`} />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E5E2DC] px-5 sm:px-6 py-4">
        <div>
          <p className="text-sm font-serif text-[#1F1F1F]">{order.order_number}</p>
          <p className="text-[10px] tracking-[0.1em] text-[#8A8582] mt-0.5">{formatDate(order.created_at)}</p>
        </div>
        <span className={`border px-3 py-1 text-[10px] font-sans tracking-[0.15em] uppercase ${STATUS_COLORS[order.status]}`}>
          {formatStatusLabel(order.status)}
        </span>
      </div>

      {/* Status progress bar */}
      <div className="px-5 sm:px-6 py-4 border-b border-[#E5E2DC]">
        <p className="mb-3 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">Progress</p>
        <OrderStatusProgress status={order.status} />
      </div>

      {/* Design image */}
      {order.design_image_url && (
        <div className="border-b border-[#E5E2DC] px-5 sm:px-6 py-4">
          <p className="mb-3 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">Your Design</p>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="overflow-hidden border border-[#E5E2DC] hover:border-[#8A8582] transition-colors"
          >
            <img
              src={order.design_image_url}
              alt="Chest design"
              className="w-full max-w-[280px] h-auto object-cover"
            />
          </button>
        </div>
      )}

      {/* Design specs */}
      <div className="px-5 sm:px-6 py-4">
        <p className="mb-3 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">Design</p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Wood', value: order.wood },
            { label: 'Style', value: order.style },
            { label: 'Color', value: order.color },
            { label: 'Hardware', value: order.hardware },
            { label: 'Decoration', value: order.decoration },
          ].map((spec) => (
            <span
              key={spec.label}
              className="border border-[#E5E2DC] px-2.5 py-1 text-[11px] text-[#1F1F1F]"
            >
              <span className="text-[#8A8582]">{spec.label}:</span>{' '}
              {formatStatusLabel(spec.value)}
            </span>
          ))}
        </div>
        {order.special_requests && (
          <div className="mt-3 border-l-2 border-[#E5E2DC] pl-3 py-1">
            <p className="text-[11px] italic font-serif text-[#8A8582]">
              &ldquo;{order.special_requests}&rdquo;
            </p>
          </div>
        )}
      </div>

      {/* Pricing */}
      {hasPrice && (
        <div className="border-t border-[#E5E2DC] px-5 sm:px-6 py-4">
          <p className="mb-3 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">Pricing</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8A8582] text-[11px]">Quoted price</span>
              <span className="font-serif text-[#1F1F1F]">{formatPrice(order.quoted_price!)}</span>
            </div>
            {order.delivery_price !== null && (
              <div className="flex justify-between">
                <span className="text-[#8A8582] text-[11px]">Delivery</span>
                <span className="font-serif text-[#1F1F1F]">{formatPrice(order.delivery_price)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#8A8582] text-[11px]">VAT ({order.vat_percent}%)</span>
              <span className="font-serif text-[#1F1F1F]">
                {formatPrice(
                  Math.round(
                    ((order.quoted_price! + (order.delivery_price ?? 0)) * order.vat_percent) / 100,
                  ),
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E5E2DC] pt-2">
              <span className="text-[11px] font-sans tracking-[0.1em] uppercase text-[#1F1F1F]">Total</span>
              <span className="font-serif text-[#1F1F1F]">
                {formatPrice(
                  Math.round(
                    (order.quoted_price! + (order.delivery_price ?? 0)) *
                      (1 + order.vat_percent / 100),
                  ),
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Status Timeline */}
      {statusHistory.length > 0 && (
        <div className="border-t border-[#E5E2DC] px-5 sm:px-6 py-4">
          <p className="mb-3 text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">Timeline</p>
          <div className="relative ml-2">
            {/* Vertical line */}
            <div className="absolute left-1 top-1.5 bottom-1.5 w-px bg-[#E5E2DC]" />

            <div className="space-y-3">
              {statusHistory.map((entry, i) => (
                <div key={entry.id} className="relative flex items-start gap-3 pl-5">
                  {/* Dot */}
                  <div
                    className={`absolute left-0 top-1 h-2.5 w-2.5 rounded-full border-2 border-white ${
                      i === statusHistory.length - 1
                        ? STATUS_DOT_COLORS[entry.to_status]
                        : 'bg-[#E5E2DC]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[11px] text-[#1F1F1F]">
                        {formatStatusLabel(entry.to_status)}
                      </span>
                      <span className="text-[10px] text-[#8A8582]">
                        {formatDate(entry.created_at)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-0.5 text-[11px] text-[#8A8582]">{entry.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Design image lightbox */}
      {lightboxOpen && order.design_image_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={order.design_image_url}
            alt="Chest design"
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}
