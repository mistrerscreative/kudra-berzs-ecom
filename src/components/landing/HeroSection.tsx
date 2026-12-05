interface HeroSectionProps {
  onStartDesigning: () => void
}

export const HeroSection = ({ onStartDesigning }: HeroSectionProps) => {
  return (
    <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden px-6">
      {/* Background video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        src="/cta-video.mp4"
      />
      {/* Dark overlay so text stays readable */}
      <div className="absolute inset-0 bg-stone-900/60" />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
          Design Your Own{' '}
          <span className="text-amber-400">Wooden Chest</span>{' '}
          in Minutes
        </h1>

        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-stone-300 sm:text-xl">
          Create a custom wooden chest using our simple builder.
          <br />
          Choose materials, style, and details — we craft it for you.
        </p>

        <button
          onClick={onStartDesigning}
          className="rounded-xl bg-amber-500 px-10 py-4 text-lg font-semibold text-stone-900 shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-400 hover:shadow-xl active:scale-[0.98]"
        >
          Start Designing Your Chest
        </button>

        <div className="mt-6 flex items-center justify-center gap-6 text-sm text-stone-300">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400" />
            Takes less than 2 minutes
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400" />
            No payment required to start
          </span>
        </div>
      </div>
    </section>
  )
}
