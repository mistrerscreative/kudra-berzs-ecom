interface CTASectionProps {
  onStartDesigning: () => void
}

export const CTASection = ({ onStartDesigning }: CTASectionProps) => {
  return (
    <section className="relative overflow-hidden bg-[#f5f0ea]">
      <div className="relative mx-auto max-w-7xl">
        <div className="grid min-h-[560px] grid-cols-1 lg:grid-cols-2">

          {/* Left — text content */}
          <div className="flex flex-col justify-center px-8 py-16 sm:px-12 lg:px-16 lg:py-20">
            {/* Eyebrow label */}
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-amber-700/20 bg-amber-700/10 px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-700" />
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-800">Handcrafted to order</span>
            </div>

            <h2 className="mb-5 text-4xl font-bold leading-tight text-stone-900 sm:text-5xl">
              Design a Chest<br />
              <span className="text-amber-700">That&apos;s Truly Yours</span>
            </h2>

            <p className="mb-8 max-w-md text-lg leading-relaxed text-stone-600">
              Choose your wood, style, finish, and hardware. Every chest is built by hand — exactly the way you imagine it.
            </p>

            {/* Feature pills */}
            <div className="mb-10 flex flex-wrap gap-3">
              {['100% Handcrafted', 'Custom Dimensions', 'Premium Materials', 'Worldwide Shipping'].map((tag) => (
                <span key={tag} className="rounded-full border border-stone-300 bg-white/70 px-4 py-1.5 text-sm text-stone-700">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={onStartDesigning}
                className="rounded-xl bg-amber-700 px-10 py-4 text-base font-semibold text-white shadow-lg shadow-amber-700/20 transition-all hover:bg-amber-800 hover:shadow-amber-800/30 active:scale-[0.98]"
              >
                Start Designing
              </button>
              <p className="text-sm text-stone-500">Free quote · No commitment</p>
            </div>
          </div>

          {/* Right — image */}
          <div className="relative flex min-h-[400px] items-center justify-center px-8 py-12 lg:min-h-0 lg:py-16">
            <img
              src="/chests/scandinavian-top-right.png"
              alt="Scandinavian light oak chest with leather strap"
              className="relative z-10 w-full max-w-md drop-shadow-2xl lg:max-w-lg"
            />
          </div>

        </div>
      </div>
    </section>
  )
}
