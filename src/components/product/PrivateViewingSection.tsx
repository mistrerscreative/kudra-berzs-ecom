import { Reveal } from '../shared/Reveal'

interface PrivateViewingSectionProps {
  onBook: () => void
}

function FeatureIcon({ name }: { name: string }) {
  switch (name) {
    case 'Up to 6 Guests':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
      )
    case 'Full Collection':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
      )
    case 'Master Craftsman':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
        </svg>
      )
    case '$500 Credited':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
        </svg>
      )
    case 'Engraving Consult':
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
        </svg>
      )
    default:
      return null
  }
}

const features = [
  { label: 'Up to 6 Guests' },
  { label: 'Full Collection' },
  { label: 'Master Craftsman' },
  { label: '$500 Credited' },
  { label: 'Engraving Consult' },
]

export function PrivateViewingSection({ onBook }: PrivateViewingSectionProps) {
  return (
    <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pb-24 md:pb-32">
      <Reveal>
        <div className="relative overflow-hidden bg-[#1F1F1F]">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 20px, white 20px, white 21px)' }} />
          <div className="relative px-8 md:px-16 lg:px-20 py-16 md:py-24">
            <div className="text-center mb-14 md:mb-16">
              <p className="text-[10px] sm:text-[11px] font-sans tracking-[0.35em] uppercase text-white/40 mb-5">
                Exclusive Experience
              </p>
              <h3 className="text-[clamp(2rem,4.5vw,3.5rem)] font-serif font-light tracking-wide leading-[1.1] text-white mb-4">
                Private Viewing
              </h3>
              <div className="flex items-center justify-center gap-4 mb-6">
                <span className="w-12 h-px bg-white/15" />
                <span className="font-serif text-xl text-white/70">$500</span>
                <span className="w-12 h-px bg-white/15" />
              </div>
              <p className="font-serif text-[15px] sm:text-base text-white/40 leading-relaxed max-w-2xl mx-auto">
                An intimate, by-appointment experience for up to six guests. View the full collection in person, guided by a master craftsman. The viewing fee is credited in full toward your chosen piece.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5 mb-14 md:mb-16">
              {features.map((feature) => (
                <div key={feature.label} className="border border-white/8 bg-white/[0.02] px-5 py-6 text-center hover:border-white/15 transition-colors duration-500">
                  <div className="w-10 h-10 mx-auto mb-4 rounded-full border border-white/10 flex items-center justify-center text-white/40">
                    <FeatureIcon name={feature.label} />
                  </div>
                  <p className="text-[11px] font-sans tracking-[0.15em] uppercase text-white/50">
                    {feature.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={onBook}
                className="group relative inline-block border border-white/40 px-12 py-4.5 text-[11px] font-sans tracking-[0.3em] uppercase overflow-hidden transition-colors duration-500 hover:text-[#1F1F1F] text-white"
              >
                <span className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                <span className="relative">Book a Private Viewing</span>
              </button>
              <p className="font-serif text-[12px] text-white/25 mt-4">
                Fee credited in full toward your purchase
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
