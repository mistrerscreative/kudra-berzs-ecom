import { Link } from 'react-router-dom'
import { ChestBuilder } from '../components/landing/ChestBuilder'

export const ConstructorPage = () => {
  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-4xl px-6 pt-10 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-amber-700"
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

        <h1 className="mt-6 text-center text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
          Build Your Custom{' '}
          <span className="text-amber-700">Chest</span>
        </h1>
        <p className="mt-3 text-center text-stone-500">
          Follow the steps below to design your perfect wooden chest.
        </p>
      </div>

      <ChestBuilder />
    </div>
  )
}
