import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../../stores/useCartStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'
import { createEcommerceOrder } from '../../services/ecommerceOrder.service'
import { getShippingRates } from '../../services/shipping.service'
import { createPaymentIntent } from '../../services/stripe.service'
import type { ShippingRate } from '../../services/shipping.service'
import type { EcommerceOrderItem } from '../../types/EcommerceOrder.types'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(price)
}

type Step = 'cart' | 'info' | 'shipping' | 'payment' | 'confirmation'
const STEPS: Step[] = ['cart', 'info', 'shipping', 'payment', 'confirmation']
const STEP_LABELS: Record<Step, string> = {
  cart: 'Bag',
  info: 'Details',
  shipping: 'Shipping',
  payment: 'Payment',
  confirmation: 'Done',
}

export const EcommerceCheckoutPage = () => {
  const cartItems = useCartStore((s) => s.items)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const clearCart = useCartStore((s) => s.clearCart)
  const subtotal = useCartStore((s) => s.subtotal())

  const user = useAuthStore((s) => s.user)
  const isCustomer = useAuthStore((s) => s.isCustomer)
  const client = useCustomerStore((s) => s.client)

  const [step, setStep] = useState<Step>('cart')
  const [error, setError] = useState('')

  // Customer info
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  // Shipping address
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [country, setCountry] = useState('')

  // Shipping rates
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([])
  const [selectedShipping, setSelectedShipping] = useState<ShippingRate | null>(null)
  const [loadingRates, setLoadingRates] = useState(false)

  // Payment
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentClientSecret, setPaymentClientSecret] = useState('')

  // Order confirmation
  const [orderNumber, setOrderNumber] = useState('')
  const [_orderId, setOrderId] = useState('')

  // VAT
  const VAT_PERCENT = 21
  const shippingCost = selectedShipping?.price ?? 0
  const vatAmount = Math.round((subtotal + shippingCost) * VAT_PERCENT) / 100
  const total = subtotal + shippingCost + vatAmount

  // Pre-fill from customer data
  useEffect(() => {
    if (isCustomer && client) {
      setName(client.full_name || '')
      setEmail(client.email || '')
      setPhone(client.phone || '')
      setStreet(client.street || '')
      setCity(client.city || '')
      setPostalCode(client.postal_code || '')
      setCountry(client.country || '')
    } else if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
    }
  }, [isCustomer, client, user])

  const currentStepIndex = STEPS.indexOf(step)

  // Step navigation
  function goToStep(target: Step) {
    const targetIndex = STEPS.indexOf(target)
    if (targetIndex <= currentStepIndex) {
      setStep(target)
      setError('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function nextStep() {
    const next = STEPS[currentStepIndex + 1]
    if (next) {
      setStep(next)
      setError('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Fetch shipping rates when entering shipping step
  async function handleShippingStep() {
    if (!name || !email) {
      setError('Please fill in your name and email.')
      return
    }
    setLoadingRates(true)
    setError('')
    try {
      // Calculate total weight from cart items (assuming price-based estimate if no weight data)
      const totalWeight = cartItems.reduce((sum, item) => sum + item.quantity * 2, 0) // default 2kg per item
      const rates = await getShippingRates({
        totalWeightKg: totalWeight,
        destinationCountry: country || 'LV',
        destinationPostalCode: postalCode || '1000',
      })
      setShippingRates(rates)
      if (rates.length > 0 && !selectedShipping) {
        setSelectedShipping(rates[0])
      }
    } catch {
      setError('Failed to load shipping rates. Please try again.')
    } finally {
      setLoadingRates(false)
    }
    nextStep()
  }

  // Create order + payment intent
  async function handlePaymentStep() {
    if (!selectedShipping) {
      setError('Please select a shipping method.')
      return
    }
    if (!street || !city || !postalCode || !country) {
      setError('Please fill in all shipping address fields.')
      return
    }
    setPaymentLoading(true)
    setError('')

    try {
      const items: EcommerceOrderItem[] = cartItems.map((item) => ({
        product_id: item.productId,
        slug: item.slug,
        name: item.name,
        image: item.image,
        quantity: item.quantity,
        unit_price: item.price,
      }))

      const order = await createEcommerceOrder({
        client_id: client?.id ?? null,
        items,
        subtotal,
        shipping_cost: shippingCost,
        shipping_method: selectedShipping.method,
        vat_percent: VAT_PERCENT,
        vat_amount: vatAmount,
        total,
        shipping_name: name,
        shipping_email: email,
        shipping_phone: phone || null,
        shipping_street: street,
        shipping_city: city,
        shipping_postal_code: postalCode,
        shipping_country: country,
      })

      setOrderId(order.id)
      setOrderNumber(order.order_number)

      // Create Stripe payment intent
      const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined
      if (stripePublishableKey) {
        const pi = await createPaymentIntent({
          orderId: order.id,
          amount: Math.round(total * 100), // cents
          currency: 'usd',
          customerEmail: email,
        })
        setPaymentClientSecret(pi.clientSecret)
      }

      nextStep()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order. Please try again.')
    } finally {
      setPaymentLoading(false)
    }
  }

  // Simulate payment (when Stripe is not configured)
  async function handleConfirmPayment() {
    setPaymentLoading(true)
    setError('')
    try {
      if (paymentClientSecret) {
        // Real Stripe payment would be handled here by Stripe Elements
        // For now, we mark as pending — webhook will update status
        setError('Stripe Elements integration pending. Order created as pending payment.')
      }
      // Mark order complete (for demo / non-stripe mode)
      clearCart()
      nextStep()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.')
    } finally {
      setPaymentLoading(false)
    }
  }

  // Empty cart redirect
  if (cartItems.length === 0 && step === 'cart') {
    return (
      <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <svg className="w-16 h-16 mx-auto text-[#8A8582] mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          <h2 className="text-2xl font-serif font-light text-[#1F1F1F] mb-3">Your bag is empty</h2>
          <p className="font-serif text-sm text-[#8A8582] mb-8">Add items to your bag to proceed to checkout.</p>
          <Link
            to="/v2/collection"
            className="inline-block bg-[#1F1F1F] text-white px-8 py-4 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors"
          >
            Browse Collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[900px] mx-auto px-6 py-8 md:py-16">
        {/* Step indicator */}
        {step !== 'confirmation' && (
          <div className="flex items-center justify-center gap-1 md:gap-3 mb-10 md:mb-16">
            {STEPS.filter((s) => s !== 'confirmation').map((s, i) => {
              const idx = STEPS.indexOf(s)
              const isCurrent = s === step
              const isPast = idx < currentStepIndex
              return (
                <div key={s} className="flex items-center gap-1 md:gap-3">
                  <button
                    onClick={() => goToStep(s)}
                    disabled={idx > currentStepIndex}
                    className={`text-[10px] md:text-[11px] font-sans tracking-[0.2em] uppercase transition-colors ${
                      isCurrent ? 'text-[#1F1F1F] font-medium' : isPast ? 'text-[#1F1F1F] cursor-pointer hover:underline' : 'text-[#C5C1BC] cursor-default'
                    }`}
                  >
                    {STEP_LABELS[s]}
                  </button>
                  {i < 3 && (
                    <span className={`w-6 md:w-10 h-px ${idx < currentStepIndex ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'}`} />
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mb-6 font-serif text-sm">
            {error}
          </div>
        )}

        {/* === STEP 1: CART REVIEW === */}
        {step === 'cart' && (
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-8">Your Bag</h1>

            <div className="space-y-4 mb-8">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex gap-4 p-4 bg-white border border-[#E5E2DC]">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-[#EDEAE5] flex-shrink-0 flex items-center justify-center p-2">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="max-w-full max-h-full object-contain" />
                    ) : (
                      <div className="w-full h-full bg-[#E5E2DC]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/v2/products/${item.slug}`} className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#1F1F1F] hover:underline line-clamp-1">
                      {item.name}
                    </Link>
                    <p className="font-serif text-lg text-[#1F1F1F] mt-1">{formatPrice(item.price)}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 border border-[#E5E2DC] flex items-center justify-center text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
                      >
                        -
                      </button>
                      <span className="font-sans text-sm text-[#1F1F1F] w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 border border-[#E5E2DC] flex items-center justify-center text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="ml-auto text-[10px] font-sans tracking-[0.15em] uppercase text-[#8A8582] hover:text-red-600 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="hidden md:block text-right">
                    <p className="font-serif text-lg text-[#1F1F1F]">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Subtotal */}
            <div className="border-t border-[#E5E2DC] pt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#8A8582]">Subtotal</span>
                <span className="font-serif text-xl text-[#1F1F1F]">{formatPrice(subtotal)}</span>
              </div>
              <p className="font-serif text-xs text-[#8A8582]">Shipping & taxes calculated at next step</p>
            </div>

            <button
              onClick={nextStep}
              disabled={cartItems.length === 0}
              className="w-full mt-8 bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              Continue to Details
            </button>
          </div>
        )}

        {/* === STEP 2: CUSTOMER INFO === */}
        {step === 'info' && (
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-8">Your Details</h1>

            {!isCustomer && (
              <div className="p-4 bg-[#EDEAE5]/50 border border-[#E5E2DC] mb-8">
                <p className="font-serif text-[12px] text-[#8A8582]">
                  Already have an account?{' '}
                  <Link to="/account" className="text-[#1F1F1F] underline">Sign in</Link>
                  {' '}to pre-fill your details and track orders.
                </p>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Full Name *</label>
                <input
                  type="text" required value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Email *</label>
                <input
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Phone</label>
                <input
                  type="tel" value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                />
              </div>

              <div className="pt-4">
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-4">Shipping Address</p>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Street Address *</label>
                    <input
                      type="text" required value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">City *</label>
                      <input
                        type="text" required value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Postal Code *</label>
                      <input
                        type="text" required value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Country *</label>
                    <input
                      type="text" required value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                      placeholder="e.g. LV, DE, FR"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleShippingStep}
              disabled={!name || !email || !street || !city || !postalCode || !country}
              className="w-full mt-8 bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              {loadingRates ? 'Loading shipping rates...' : 'Continue to Shipping'}
            </button>
          </div>
        )}

        {/* === STEP 3: SHIPPING === */}
        {step === 'shipping' && (
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-8">Shipping Method</h1>

            <div className="mb-6 p-4 bg-[#EDEAE5]/50 border border-[#E5E2DC]">
              <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">Delivering to</p>
              <p className="font-serif text-sm text-[#1F1F1F]">{name}</p>
              <p className="font-serif text-sm text-[#8A8582]">{street}, {city} {postalCode}, {country}</p>
              <button onClick={() => goToStep('info')} className="mt-2 text-[10px] font-sans tracking-[0.15em] uppercase text-[#1F1F1F] underline">
                Edit
              </button>
            </div>

            <div className="space-y-3 mb-8">
              {shippingRates.map((rate) => (
                <button
                  key={rate.method}
                  onClick={() => setSelectedShipping(rate)}
                  className={`w-full p-4 border text-left transition-colors ${
                    selectedShipping?.method === rate.method
                      ? 'border-[#1F1F1F] bg-white'
                      : 'border-[#E5E2DC] bg-transparent hover:border-[#8A8582]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#1F1F1F]">{rate.label}</p>
                      <p className="font-serif text-xs text-[#8A8582] mt-1">{rate.estimatedDays}</p>
                    </div>
                    <p className="font-serif text-lg text-[#1F1F1F]">{formatPrice(rate.price)}</p>
                  </div>
                </button>
              ))}
              {shippingRates.length === 0 && !loadingRates && (
                <p className="font-serif text-sm text-[#8A8582] text-center py-4">No shipping rates available.</p>
              )}
            </div>

            {/* Order summary */}
            <div className="border-t border-[#E5E2DC] pt-4 space-y-2 mb-8">
              <div className="flex justify-between text-sm">
                <span className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#8A8582]">Subtotal</span>
                <span className="font-serif text-[#1F1F1F]">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#8A8582]">Shipping</span>
                <span className="font-serif text-[#1F1F1F]">{selectedShipping ? formatPrice(shippingCost) : '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#8A8582]">VAT ({VAT_PERCENT}%)</span>
                <span className="font-serif text-[#1F1F1F]">{formatPrice(vatAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E2DC]">
                <span className="font-sans text-[11px] tracking-[0.15em] uppercase text-[#1F1F1F]">Total</span>
                <span className="font-serif text-xl text-[#1F1F1F]">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={handlePaymentStep}
              disabled={!selectedShipping || paymentLoading}
              className="w-full bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              {paymentLoading ? 'Creating order...' : 'Continue to Payment'}
            </button>
          </div>
        )}

        {/* === STEP 4: PAYMENT === */}
        {step === 'payment' && (
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-8">Payment</h1>

            {/* Order summary */}
            <div className="p-4 bg-white border border-[#E5E2DC] mb-8">
              <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">Order Summary</p>
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between items-center py-2">
                  <span className="font-serif text-sm text-[#1F1F1F]">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-serif text-sm text-[#1F1F1F]">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-[#E5E2DC] mt-2 pt-2 space-y-1">
                <div className="flex justify-between text-xs text-[#8A8582]">
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#8A8582]">
                  <span>Shipping ({selectedShipping?.label})</span><span>{formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#8A8582]">
                  <span>VAT ({VAT_PERCENT}%)</span><span>{formatPrice(vatAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5E2DC] font-medium">
                  <span className="font-sans text-sm text-[#1F1F1F]">Total</span>
                  <span className="font-serif text-lg text-[#1F1F1F]">{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {paymentClientSecret ? (
              <div className="p-6 bg-white border border-[#E5E2DC] mb-8">
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-4">Card Details</p>
                <p className="font-serif text-sm text-[#8A8582] text-center py-8">
                  Stripe Elements will be mounted here when @stripe/react-stripe-js is installed.
                  <br />
                  Payment Intent created: {paymentClientSecret.substring(0, 20)}...
                </p>
              </div>
            ) : (
              <div className="p-6 border border-amber-300 bg-amber-50 mb-8">
                <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-amber-800 font-medium mb-2">Stripe not configured</p>
                <p className="font-serif text-sm text-amber-700 leading-relaxed">
                  Add <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">VITE_STRIPE_PUBLISHABLE_KEY</code> and{' '}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">STRIPE_SECRET_KEY</code> to your{' '}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">.env</code> file, then deploy the{' '}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">create-payment-intent</code> Edge Function to enable payments.
                </p>
                <p className="font-serif text-xs text-amber-600 mt-3">
                  For now, you can complete this order without payment — it will be saved with "pending payment" status for manual processing.
                </p>
              </div>
            )}

            <button
              onClick={handleConfirmPayment}
              disabled={paymentLoading}
              className="w-full bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              {paymentLoading ? 'Processing...' : paymentClientSecret ? 'Pay Now' : 'Complete Order (No Payment)'}
            </button>
          </div>
        )}

        {/* === STEP 5: CONFIRMATION === */}
        {step === 'confirmation' && (
          <div className="text-center py-8">
            <svg className="w-20 h-20 mx-auto text-[#1F1F1F] mb-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">Order Confirmed</p>
            <h1 className="text-3xl md:text-4xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4">
              Thank You
            </h1>
            <p className="font-serif text-lg text-[#8A8582] leading-relaxed mb-2">
              Your order <span className="text-[#1F1F1F] font-medium">{orderNumber}</span> has been placed.
            </p>
            <p className="font-serif text-sm text-[#8A8582] leading-relaxed mb-10">
              A confirmation email has been sent to <span className="text-[#1F1F1F]">{email}</span>.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/v2/collection"
                className="border border-[#E5E2DC] text-[#1F1F1F] px-8 py-4 font-sans text-[11px] tracking-[0.2em] uppercase hover:border-[#1F1F1F] transition-colors"
              >
                Continue Shopping
              </Link>
              {isCustomer && (
                <Link
                  to="/account"
                  className="bg-[#1F1F1F] text-white px-8 py-4 font-sans text-[11px] tracking-[0.2em] uppercase hover:bg-[#333] transition-colors"
                >
                  View Account
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
