import { Link, useLocation } from 'react-router-dom'

export const NotFoundPage = () => {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  if (isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="max-w-md text-center">
          <p className="mb-2 text-5xl font-bold text-stone-200">404</p>
          <h2 className="mb-2 text-lg font-semibold text-stone-900">Page not found</h2>
          <p className="mb-6 text-sm text-stone-500">The page you&apos;re looking for doesn&apos;t exist.</p>
          <Link
            to="/admin"
            className="inline-block rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F7F4] p-8">
      <div className="max-w-md text-center">
        <p className="mb-2 text-6xl font-serif font-light text-[#E5E2DC]">404</p>
        <h2 className="mb-3 text-2xl font-serif font-light tracking-wide text-[#1F1F1F]">
          Page not found
        </h2>
        <p className="mb-6 text-sm text-[#8A8582]">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-block border border-[#1F1F1F] bg-[#1F1F1F] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-white hover:bg-[#333] transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  )
}
