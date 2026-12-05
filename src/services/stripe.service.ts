/**
 * Stripe Payment Service
 *
 * Handles client-side Stripe operations.
 * Payment intent creation is done via Supabase Edge Function.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export interface CreatePaymentIntentResponse {
  clientSecret: string
  paymentIntentId: string
}

/**
 * Create a Stripe PaymentIntent via Edge Function
 */
export async function createPaymentIntent(params: {
  orderId: string
  amount: number // in cents
  currency: string
  customerEmail: string
}): Promise<CreatePaymentIntentResponse> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/create-payment-intent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(params),
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ error: 'Payment initialization failed' })) as { error: string }
    throw new Error(errData.error || 'Payment initialization failed')
  }

  return res.json() as Promise<CreatePaymentIntentResponse>
}
