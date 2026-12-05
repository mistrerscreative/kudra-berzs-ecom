import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  variant?: 'admin' | 'public'
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    const isAdmin = this.props.variant === 'admin'

    if (isAdmin) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center p-8">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <svg className="h-7 w-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
            </div>
            <h2 className="mb-2 text-lg font-semibold text-stone-900">Something went wrong</h2>
            <p className="mb-4 text-sm text-stone-500">An error occurred while rendering this section.</p>
            {this.state.error && (
              <details className="mb-4 rounded-xl border border-stone-200 bg-stone-50 p-3 text-left">
                <summary className="cursor-pointer text-xs font-medium text-stone-600">Error details</summary>
                <pre className="mt-2 overflow-auto text-xs text-red-600">{this.state.error.message}</pre>
              </details>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }

    // Public variant
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F7F4] p-8">
        <div className="max-w-md text-center">
          <h2 className="mb-3 text-2xl font-serif font-light tracking-wide text-[#1F1F1F]">
            Something went wrong
          </h2>
          <p className="mb-6 text-sm text-[#8A8582]">
            We encountered an unexpected error. Please try refreshing the page.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={this.handleReset}
              className="border border-[#E5E2DC] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors"
            >
              Try Again
            </button>
            <a
              href="/"
              className="border border-[#1F1F1F] bg-[#1F1F1F] px-6 py-3 text-[11px] font-sans tracking-[0.2em] uppercase text-white hover:bg-[#333] transition-colors"
            >
              Go Home
            </a>
          </div>
        </div>
      </div>
    )
  }
}
