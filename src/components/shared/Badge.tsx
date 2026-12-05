import { type ReactNode } from 'react'

type BadgeVariant =
  | 'new'
  | 'awaiting_price'
  | 'price_sent'
  | 'order_confirmed'
  | 'awaiting_payment'
  | 'in_production'
  | 'awaiting_shipping'
  | 'shipped'
  | 'received'
  | 'problem'
  | 'lead'
  | 'client'
  | 'inactive'

interface BadgeProps {
  variant: BadgeVariant
  children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  new: 'bg-blue-100 text-blue-800',
  awaiting_price: 'bg-amber-100 text-amber-800',
  price_sent: 'bg-orange-100 text-orange-800',
  order_confirmed: 'bg-emerald-100 text-emerald-800',
  awaiting_payment: 'bg-yellow-100 text-yellow-800',
  in_production: 'bg-purple-100 text-purple-800',
  awaiting_shipping: 'bg-cyan-100 text-cyan-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  received: 'bg-teal-100 text-teal-800',
  problem: 'bg-red-100 text-red-800',
  lead: 'bg-yellow-100 text-yellow-800',
  client: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
}

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}
    >
      {children}
    </span>
  )
}
