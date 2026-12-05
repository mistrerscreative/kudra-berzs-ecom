import { Link, useSearchParams } from 'react-router-dom'

export const ThankYouPage = () => {
  const [searchParams] = useSearchParams()
  const orderNumber = searchParams.get('order')

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <div className="mx-auto max-w-lg text-center">
        {/* Checkmark icon */}
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-12 w-12 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        </div>

        <h1 className="mb-4 text-4xl font-bold tracking-tight text-stone-900">
          Thank You!
        </h1>

        <p className="text-lg text-stone-600">
          Your order has been submitted successfully.
        </p>

        {orderNumber && (
          <div className="mt-6 inline-block rounded-xl border border-stone-200 bg-white px-6 py-4 shadow-sm">
            <p className="text-sm text-stone-500">Order Number</p>
            <p className="mt-1 text-xl font-semibold text-amber-700">
              {orderNumber}
            </p>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-6 py-4">
          <p className="text-sm font-medium text-amber-800">
            We&apos;ll review your order and get back to you within 24 hours.
          </p>
        </div>

        <Link
          to="/"
          className="mt-10 inline-flex items-center gap-2 rounded-xl bg-amber-700 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-amber-800"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5 8.25 12l7.5-7.5"
            />
          </svg>
          Back to Home
        </Link>
      </div>
    </div>
  )
}
