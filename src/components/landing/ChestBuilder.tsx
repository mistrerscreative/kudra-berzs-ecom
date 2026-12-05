import { useState, useEffect, forwardRef } from 'react'
import {
  BuilderStep,
  BuilderSelections,
  STEP_LABELS,
  WOOD_OPTIONS,
  STYLE_OPTIONS,
  COLOR_OPTIONS,
  HARDWARE_OPTIONS,
  DECORATION_OPTIONS,
} from '../../types/Builder.types'
import { BuilderStepCard } from './BuilderStepCard'
import { signUp } from '../../services/auth.service'
import { createClient, updateClient } from '../../services/clients.service'
import { createOrder, generateOrderNumber } from '../../services/orders.service'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'

const TOTAL_STEPS: BuilderStep = 7

type AccountMode = 'guest' | 'register'

export const ChestBuilder = forwardRef<HTMLElement>((_props, ref) => {
  const isCustomer = useAuthStore((s) => s.isCustomer)
  const user = useAuthStore((s) => s.user)
  const customerClient = useCustomerStore((s) => s.client)

  const [step, setStep] = useState<BuilderStep>(1)
  const [selections, setSelections] = useState<BuilderSelections>({
    wood: null, processing: null, exteriorFinish: null, interior: null, personalization: null, packaging: null,
    style: null, color: null, hardware: null, decoration: null,
    carvingNote: '', printNote: '', engravingNote: '', packagingNote: '',
    specialRequests: '',
    customMaterialNote: '',
    contact: { name: '', phone: '', email: '', country: '' },
  })
  const [accountMode, setAccountMode] = useState<AccountMode>('guest')

  // Pre-fill contact form when logged-in customer data is available
  useEffect(() => {
    if (isCustomer && customerClient) {
      setSelections((prev) => ({
        ...prev,
        contact: {
          name: customerClient.full_name || prev.contact.name,
          email: customerClient.email || prev.contact.email,
          phone: customerClient.phone || prev.contact.phone,
          country: customerClient.country || prev.contact.country,
        },
      }))
    }
  }, [isCustomer, customerClient])
  const [regPassword, setRegPassword] = useState('')
  const [regConfirm, setRegConfirm] = useState('')
  const [regError, setRegError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Popup state
  const [showReview, setShowReview] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')

  const updateSelection = (key: keyof BuilderSelections, value: string) => {
    setSelections((prev) => ({ ...prev, [key]: value }))
  }

  const updateContact = (key: keyof BuilderSelections['contact'], value: string) => {
    setSelections((prev) => ({
      ...prev,
      contact: { ...prev.contact, [key]: value },
    }))
  }

  const contactValid =
    selections.contact.name.trim() !== '' &&
    selections.contact.email.trim() !== '' &&
    selections.contact.phone.trim() !== ''

  const passwordValid =
    regPassword.length >= 6 && regPassword === regConfirm

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return selections.wood !== null
      case 2: return selections.style !== null
      case 3: return selections.color !== null
      case 4: return selections.hardware !== null
      case 5: return selections.decoration !== null
      case 6: return true
      case 7: return isCustomer ? contactValid : accountMode === 'guest' ? contactValid : contactValid && passwordValid
      default: return false
    }
  }

  const goNext = () => {
    if (step < TOTAL_STEPS) setStep((step + 1) as BuilderStep)
  }

  const goBack = () => {
    if (step > 1) setStep((step - 1) as BuilderStep)
  }

  const handleSubmitClick = () => {
    setShowReview(true)
  }

  const handleApproveAndSubmit = async () => {
    setRegError('')
    setSubmitting(true)
    try {
      let signUpResult: { user?: { id: string } | null } | null = null
      if (accountMode === 'register' && !isCustomer) {
        const result = await signUp(selections.contact.email, regPassword, selections.contact.name)
        signUpResult = result
      }

      let clientId: string

      if (isCustomer && customerClient) {
        // Logged-in customer: reuse existing client row, update contact info
        await updateClient(customerClient.id, {
          full_name: selections.contact.name.trim(),
          phone: selections.contact.phone.trim(),
          email: selections.contact.email.trim(),
          country: selections.contact.country.trim(),
        })
        clientId = customerClient.id
      } else {
        // Guest or new registration: create a new client row
        const newUserId = signUpResult?.user?.id ?? null
        const client = await createClient({
          full_name: selections.contact.name.trim(),
          phone: selections.contact.phone.trim(),
          email: selections.contact.email.trim(),
          city: '',
          country: selections.contact.country.trim(),
          street: '',
          postal_code: '',
          user_id: newUserId,
          preferred_contact: 'email',
          source: 'other',
          status: 'lead',
          notes: null,
        })
        clientId = client.id
      }

      const generatedNumber = await generateOrderNumber()
      const params = new URLSearchParams(window.location.search)

      await createOrder({
        order_number: generatedNumber,
        client_id: clientId,
        status: 'new',
        wood: selections.wood!,
        style: selections.style!,
        color: selections.color!,
        hardware: selections.hardware!,
        decoration: selections.decoration!,
        special_requests: selections.specialRequests.trim() || null,
        quoted_price: null,
        delivery_price: null,
        vat_percent: 21,
        utm_source: params.get('utm_source'),
        utm_medium: params.get('utm_medium'),
        utm_campaign: params.get('utm_campaign'),
      })

      // Refresh customer store so the order shows in the account modal
      if (isCustomer && user) {
        useCustomerStore.getState().fetchCustomerData(user.id).catch(() => null)
      } else if (signUpResult?.user) {
        // New registration: initialize auth to pick up the session
        useAuthStore.getState().initialize().catch(() => null)
      }

      setOrderNumber(generatedNumber)
      setShowReview(false)
      setShowSuccess(true)
    } catch (err: unknown) {
      const e = err as { message?: string }
      const msg = e?.message || String(err)
      console.error('Order submission failed:', err)
      setRegError(msg || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  /** Get human-friendly label for a selected option value */
  const getLabel = (options: { value: string; label: string }[], val: string | null) =>
    options.find((o) => o.value === val)?.label ?? '—'

  return (
    <>
      <section ref={ref} className="bg-stone-50 px-6 py-24">
        <div className="mx-auto max-w-4xl">
          {/* ── Heading ── */}
          <div className="mb-14 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
              <svg className="h-7 w-7 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Create Your Chest in{' '}
              <span className="relative">
                <span className="text-amber-700">6 Simple Steps</span>
                <span className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-amber-200" />
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-stone-500">
              Choose materials, style, and finishing touches. We&apos;ll handcraft your
              unique chest and deliver it to your door.
            </p>
          </div>

          <ProgressBar currentStep={step} />

          <div className="mt-12 rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
            <StepContent
              step={step}
              selections={selections}
              onSelect={updateSelection}
              onContactChange={updateContact}
              accountMode={accountMode}
              onAccountModeChange={setAccountMode}
              regPassword={regPassword}
              regConfirm={regConfirm}
              onRegPasswordChange={setRegPassword}
              onRegConfirmChange={setRegConfirm}
              isLoggedIn={isCustomer}
            />

            {regError && !showReview && (
              <p className="mt-4 text-center text-sm text-red-500">{regError}</p>
            )}

            <div className="mt-10 flex items-center justify-between">
              <button
                onClick={goBack}
                disabled={step === 1}
                className="rounded-lg px-6 py-3 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 disabled:invisible"
              >
                Back
              </button>

              {step < TOTAL_STEPS ? (
                <button
                  onClick={goNext}
                  disabled={!canProceed()}
                  className="rounded-xl bg-amber-700 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleSubmitClick}
                  disabled={!canProceed() || submitting}
                  className="rounded-xl bg-green-700 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Review &amp; Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Review Popup ── */}
      {showReview && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl">
            {/* Close */}
            <button
              onClick={() => setShowReview(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-600"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Design Preview Icon */}
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50">
              <svg className="h-8 w-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
              </svg>
            </div>

            <h3 className="mb-2 text-center text-xl font-bold text-stone-900">
              Review Your Design
            </h3>
            <p className="mb-6 text-center text-sm text-stone-500">
              Please confirm the details below before we begin crafting your chest.
            </p>

            {/* Design Summary Card */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <SummaryRow label="Wood" value={getLabel(WOOD_OPTIONS, selections.wood)} color={WOOD_OPTIONS.find((o) => o.value === selections.wood)?.preview} />
                <SummaryRow label="Style" value={getLabel(STYLE_OPTIONS, selections.style)} />
                <SummaryRow label="Color" value={getLabel(COLOR_OPTIONS, selections.color)} color={COLOR_OPTIONS.find((o) => o.value === selections.color)?.preview} />
                <SummaryRow label="Hardware" value={getLabel(HARDWARE_OPTIONS, selections.hardware)} color={HARDWARE_OPTIONS.find((o) => o.value === selections.hardware)?.preview} />
                <div className="col-span-2">
                  <SummaryRow label="Decoration" value={getLabel(DECORATION_OPTIONS, selections.decoration)} />
                </div>
                {selections.specialRequests.trim() && (
                  <div className="col-span-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Special Requests</p>
                    <p className="mt-0.5 text-stone-700">{selections.specialRequests}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Summary */}
            <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-5">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-stone-400">Contact</p>
              <p className="text-sm font-medium text-stone-800">{selections.contact.name}</p>
              <p className="text-sm text-stone-600">{selections.contact.email}</p>
              <p className="text-sm text-stone-600">{selections.contact.phone}</p>
              {selections.contact.country && (
                <p className="text-sm text-stone-600">{selections.contact.country}</p>
              )}
            </div>

            <p className="mt-5 text-center text-xs text-stone-400">
              Does everything look correct? Once submitted, our team will contact you within 24 hours.
            </p>

            {regError && (
              <p className="mt-3 text-center text-sm text-red-500">{regError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowReview(false)}
                className="flex-1 rounded-xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
              >
                Go Back &amp; Edit
              </button>
              <button
                onClick={handleApproveAndSubmit}
                disabled={submitting}
                className="flex-1 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-green-800 disabled:opacity-50"
              >
                {submitting ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'Approve & Submit'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Success Popup ── */}
      {showSuccess && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl">
            {/* Close */}
            <button
              onClick={() => setShowSuccess(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-600"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Checkmark */}
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>

            <h3 className="mb-2 text-center text-2xl font-bold text-stone-900">
              Order Submitted!
            </h3>
            <p className="mb-6 text-center text-sm text-stone-500">
              Your custom chest design has been received. Here&apos;s what happens next:
            </p>

            {/* Order number */}
            {orderNumber && (
              <div className="mx-auto mb-6 w-fit rounded-xl border border-stone-200 bg-stone-50 px-5 py-3 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Order Number</p>
                <p className="mt-0.5 text-lg font-bold text-amber-700">{orderNumber}</p>
              </div>
            )}

            {/* Design image placeholder + Invoice preview side by side */}
            <div className="mb-6 grid grid-cols-2 gap-3">
              {/* Design image placeholder */}
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-5">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                  <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-stone-700">Your Chest Preview</p>
                <p className="mt-1 text-center text-[10px] leading-tight text-stone-400">
                  A rendered preview of your chest will appear here shortly
                </p>
              </div>

              {/* Invoice preview */}
              <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-stone-50 p-5">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-stone-700">Quote &amp; Invoice</p>
                <p className="mt-1 text-center text-[10px] leading-tight text-stone-400">
                  We&apos;ll email your detailed quote to {selections.contact.email.split('@')[0]}@...
                </p>
              </div>
            </div>

            {/* What happens next */}
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-stone-50 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Your Order Details</p>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                  <svg className="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-800">Design Saved</p>
                  <p className="text-xs text-stone-500">
                    <span className="font-medium">{getLabel(WOOD_OPTIONS, selections.wood)}</span> wood,{' '}
                    <span className="font-medium">{getLabel(STYLE_OPTIONS, selections.style)}</span> style,{' '}
                    <span className="font-medium">{getLabel(COLOR_OPTIONS, selections.color)}</span> color,{' '}
                    <span className="font-medium">{getLabel(DECORATION_OPTIONS, selections.decoration)}</span> decoration
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                  <svg className="h-4 w-4 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-800">We&apos;ll Contact You</p>
                  <p className="text-xs text-stone-500">
                    Expect an email at <span className="font-medium">{selections.contact.email}</span> within 24 hours with your quote and next steps.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                  <svg className="h-4 w-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.049.58.025 1.194-.14 1.743" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-800">Handcrafted for You</p>
                  <p className="text-xs text-stone-500">
                    Once you approve the quote, our craftsmen begin building your one-of-a-kind chest.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setShowSuccess(false)
                setStep(1)
                setSelections({
                  wood: null, processing: null, exteriorFinish: null, interior: null, personalization: null, packaging: null,
                  style: null, color: null, hardware: null, decoration: null,
                  carvingNote: '', printNote: '', engravingNote: '', packagingNote: '',
                  specialRequests: '',
                  customMaterialNote: '',
                  contact: { name: '', phone: '', email: '', country: '' },
                })
                setAccountMode('guest')
                setRegPassword('')
                setRegConfirm('')
                setRegError('')
                setOrderNumber('')
              }}
              className="mt-6 w-full rounded-xl bg-amber-700 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-amber-800"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  )
})

ChestBuilder.displayName = 'ChestBuilder'

/* ---------- Summary Row ---------- */

function SummaryRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-stone-400">{label}</p>
      <div className="mt-0.5 flex items-center gap-2">
        {color && (
          <span className="inline-block h-4 w-4 rounded-md border border-stone-200" style={{ backgroundColor: color }} />
        )}
        <span className="font-medium text-stone-800">{value}</span>
      </div>
    </div>
  )
}

/* ---------- Progress Bar ---------- */

interface ProgressBarProps {
  currentStep: BuilderStep
}

const ProgressBar = ({ currentStep }: ProgressBarProps) => {
  const steps = ([1, 2, 3, 4, 5, 6, 7] as BuilderStep[])

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2">
      {steps.map((s) => (
        <div key={s} className="flex items-center gap-1 sm:gap-2">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                s === currentStep
                  ? 'bg-amber-700 text-white'
                  : s < currentStep
                    ? 'bg-amber-200 text-amber-800'
                    : 'bg-stone-200 text-stone-400'
              }`}
            >
              {s < currentStep ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              ) : (
                s
              )}
            </div>
            <span className="mt-1 hidden text-xs text-stone-500 sm:block">
              {STEP_LABELS[s]}
            </span>
          </div>
          {s < 7 && (
            <div className={`h-0.5 w-4 sm:w-8 ${s < currentStep ? 'bg-amber-300' : 'bg-stone-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

/* ---------- Step Content ---------- */

interface StepContentProps {
  step: BuilderStep
  selections: BuilderSelections
  onSelect: (key: keyof BuilderSelections, value: string) => void
  onContactChange: (key: keyof BuilderSelections['contact'], value: string) => void
  accountMode: AccountMode
  onAccountModeChange: (mode: AccountMode) => void
  regPassword: string
  regConfirm: string
  onRegPasswordChange: (v: string) => void
  onRegConfirmChange: (v: string) => void
  isLoggedIn: boolean
}

const StepContent = ({
  step, selections, onSelect, onContactChange,
  accountMode, onAccountModeChange,
  regPassword, regConfirm, onRegPasswordChange, onRegConfirmChange,
  isLoggedIn,
}: StepContentProps) => {
  switch (step) {
    case 1:
      return (
        <div>
          <h3 className="mb-2 text-xl font-semibold text-stone-900">Step 1 — Choose Your Wood</h3>
          <p className="mb-6 text-sm text-stone-500">Each wood type has unique grain patterns, weight, and character. Select the one that suits your vision.</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {WOOD_OPTIONS.map((opt) => (
              <BuilderStepCard
                key={opt.value}
                option={opt}
                isSelected={selections.wood === opt.value}
                onSelect={(v) => onSelect('wood', v)}
              />
            ))}
          </div>
        </div>
      )
    case 2:
      return (
        <div>
          <h3 className="mb-6 text-xl font-semibold text-stone-900">Step 2 — Choose Design Style</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STYLE_OPTIONS.map((opt) => (
              <BuilderStepCard
                key={opt.value}
                option={opt}
                isSelected={selections.style === opt.value}
                onSelect={(v) => onSelect('style', v)}
              />
            ))}
          </div>
        </div>
      )
    case 3:
      return (
        <div>
          <h3 className="mb-6 text-xl font-semibold text-stone-900">Step 3 — Choose Color Palette</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {COLOR_OPTIONS.map((opt) => (
              <BuilderStepCard
                key={opt.value}
                option={opt}
                isSelected={selections.color === opt.value}
                onSelect={(v) => onSelect('color', v)}
              />
            ))}
          </div>
        </div>
      )
    case 4:
      return (
        <div>
          <h3 className="mb-6 text-xl font-semibold text-stone-900">Step 4 — Choose Hardware</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {HARDWARE_OPTIONS.map((opt) => (
              <BuilderStepCard
                key={opt.value}
                option={opt}
                isSelected={selections.hardware === opt.value}
                onSelect={(v) => onSelect('hardware', v)}
              />
            ))}
          </div>
        </div>
      )
    case 5:
      return (
        <div>
          <h3 className="mb-2 text-xl font-semibold text-stone-900">Step 5 — Choose Decorations</h3>
          <p className="mb-6 text-sm text-stone-500">Add character to your chest with decorative elements — from minimalist to ornate.</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {DECORATION_OPTIONS.map((opt) => (
              <BuilderStepCard
                key={opt.value}
                option={opt}
                isSelected={selections.decoration === opt.value}
                onSelect={(v) => onSelect('decoration', v)}
              />
            ))}
          </div>
        </div>
      )
    case 6:
      return (
        <div>
          <h3 className="mb-6 text-xl font-semibold text-stone-900">Step 6 — Special Requests</h3>
          <p className="mb-4 text-sm text-stone-500">
            Optional: engraving text, symbols, custom carving instructions, or anything else.
          </p>
          <textarea
            value={selections.specialRequests}
            onChange={(e) => onSelect('specialRequests', e.target.value)}
            placeholder="E.g., Engrave initials 'A.B.' on the lid, add a family crest carving..."
            rows={5}
            className="w-full rounded-xl border border-stone-300 px-4 py-3 text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
          />
        </div>
      )
    case 7: {
      const inputCls = 'w-full rounded-xl border border-stone-300 px-4 py-3 text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200'
      const passwordMismatch = regConfirm.length > 0 && regPassword !== regConfirm
      const passwordTooShort = regPassword.length > 0 && regPassword.length < 6
      return (
        <div>
          <h3 className="mb-6 text-xl font-semibold text-stone-900">Step 7 — Your Contact Details</h3>
          <p className="mb-5 text-sm text-stone-500">
            We&apos;ll reach out to discuss your design and provide a quote.
          </p>

          {/* Logged-in customer badge */}
          {isLoggedIn ? (
            <div className="mb-7 flex items-center gap-3 rounded-2xl border-2 border-green-200 bg-green-50 px-4 py-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </div>
              <span>
                <span className="block text-sm font-semibold text-stone-800">Signed in as {selections.contact.email}</span>
                <span className="block text-xs text-green-600">Your details are pre-filled from your account</span>
              </span>
            </div>
          ) : (
            /* Account mode toggle */
            <div className="mb-7 flex gap-3">
              <button
                type="button"
                onClick={() => onAccountModeChange('guest')}
                className={`flex flex-1 items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
                  accountMode === 'guest'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  accountMode === 'guest' ? 'border-amber-500' : 'border-stone-300'
                }`}>
                  {accountMode === 'guest' && <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-stone-800">Continue without account</span>
                  <span className="block text-xs text-stone-500">Just submit your design — we&apos;ll contact you</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onAccountModeChange('register')}
                className={`flex flex-1 items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
                  accountMode === 'register'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  accountMode === 'register' ? 'border-amber-500' : 'border-stone-300'
                }`}>
                  {accountMode === 'register' && <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-stone-800">Create an account</span>
                  <span className="block text-xs text-stone-500">Track your order status online</span>
                </span>
              </button>
            </div>
          )}

          {/* Contact fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1 block text-sm font-medium text-stone-700">Name *</label>
              <input id="contact-name" type="text" value={selections.contact.name} onChange={(e) => onContactChange('name', e.target.value)} placeholder="Your full name" className={inputCls} />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1 block text-sm font-medium text-stone-700">Email *</label>
              <input id="contact-email" type="email" value={selections.contact.email} onChange={(e) => onContactChange('email', e.target.value)} placeholder="your@email.com" className={inputCls} />
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-1 block text-sm font-medium text-stone-700">Phone / Messenger *</label>
              <input id="contact-phone" type="tel" value={selections.contact.phone} onChange={(e) => onContactChange('phone', e.target.value)} placeholder="+XX XXX XXX XXX" className={inputCls} />
            </div>
            <div>
              <label htmlFor="contact-country" className="mb-1 block text-sm font-medium text-stone-700">Country</label>
              <input id="contact-country" type="text" value={selections.contact.country} onChange={(e) => onContactChange('country', e.target.value)} placeholder="Your country" className={inputCls} />
            </div>

            {/* Password fields — only when creating account (not when already logged in) */}
            {!isLoggedIn && accountMode === 'register' && (
              <>
                <div>
                  <label htmlFor="reg-password" className="mb-1 block text-sm font-medium text-stone-700">Password *</label>
                  <input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => onRegPasswordChange(e.target.value)}
                    placeholder="Min. 6 characters"
                    className={`${inputCls} ${passwordTooShort ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                  />
                  {passwordTooShort && <p className="mt-1 text-xs text-red-500">At least 6 characters</p>}
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="mb-1 block text-sm font-medium text-stone-700">Confirm Password *</label>
                  <input
                    id="reg-confirm"
                    type="password"
                    value={regConfirm}
                    onChange={(e) => onRegConfirmChange(e.target.value)}
                    placeholder="Repeat password"
                    className={`${inputCls} ${passwordMismatch ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : ''}`}
                  />
                  {passwordMismatch && <p className="mt-1 text-xs text-red-500">Passwords don&apos;t match</p>}
                </div>
              </>
            )}
          </div>
        </div>
      )
    }
  }
}
