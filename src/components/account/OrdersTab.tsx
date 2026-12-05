import { useCustomerStore } from '../../stores/useCustomerStore'
import { OrderCard } from './OrderCard'

export function OrdersTab() {
  const { orders, statusHistory, isLoading } = useCustomerStore()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-[#1F1F1F]"
              style={{ animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite` }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <svg className="h-6 w-6 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
        <p className="text-sm font-serif text-[#1F1F1F]">No orders yet</p>
        <p className="text-[11px] text-[#8A8582]">Your chest designs will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4 py-6">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          statusHistory={statusHistory.filter((h) => h.order_id === order.id)}
        />
      ))}
    </div>
  )
}
