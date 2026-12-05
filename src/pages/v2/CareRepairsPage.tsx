export const CareRepairsPage = () => {
  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[800px] mx-auto px-6 md:px-12 py-24 md:py-32">
        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">Client Services</p>
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-12">Care & Repairs</h1>

        <div className="space-y-10 font-serif text-[15px] text-[#1F1F1F]/70 leading-[1.9]">
          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">Caring for Your Chest</h2>
            <p className="mb-3">Every Jackoré chest is built from solid hardwood and finished with natural wax, designed to age gracefully over decades of use. With minimal care, the wood develops a rich patina that only improves with time.</p>
            <div className="bg-[#EDEAE5]/50 border border-[#E5E2DC] p-6 space-y-4">
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Regular dusting</span>
                <p className="text-sm text-[#1F1F1F]/70">Wipe surfaces gently with a soft, dry cloth. Avoid microfibre on waxed finishes as it can strip the coating over time.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Wax treatment</span>
                <p className="text-sm text-[#1F1F1F]/70">Apply a thin layer of natural beeswax or the care wax included with your order every 6&ndash;12 months. Buff with a clean cloth in the direction of the grain.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Spills & moisture</span>
                <p className="text-sm text-[#1F1F1F]/70">Blot spills immediately with a dry cloth. Never leave wet items on the surface. If water marks appear, a light re-waxing will usually restore the finish.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Placement</span>
                <p className="text-sm text-[#1F1F1F]/70">Keep your chest away from direct sunlight and heat sources such as radiators. Wood expands and contracts with humidity &mdash; a stable environment helps prevent warping.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">Hardware Care</h2>
            <p>Our brass and iron hardware is hand-finished and will develop its own character over time. For brass, a gentle polish with a soft cloth restores lustre. Iron fittings may be wiped with a lightly oiled cloth to prevent oxidation. Avoid abrasive cleaners on all metal components.</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">Leather & Fabric</h2>
            <p>If your chest includes leather straps or lined interiors, treat leather with a quality leather conditioner once or twice a year. For fabric linings, vacuum gently on a low setting to remove dust. Spot-clean with a damp cloth if needed &mdash; avoid soaking.</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">Repairs & Restoration</h2>
            <p className="mb-3">Every Jackoré chest is backed by a lifetime structural warranty. Should your chest ever need attention &mdash; whether from everyday wear or accidental damage &mdash; our workshop offers a full restoration service.</p>
            <div className="bg-[#EDEAE5]/50 border border-[#E5E2DC] p-6 space-y-4">
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">What&rsquo;s covered</span>
                <p className="text-sm text-[#1F1F1F]/70">Structural joints, hinges, locks, and any defect in materials or craftsmanship are covered for the lifetime of the piece at no charge.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Cosmetic restoration</span>
                <p className="text-sm text-[#1F1F1F]/70">Surface refinishing, re-waxing, scratch repair, and hardware replacement are available as a paid service. We provide a quote before any work begins.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">How it works</span>
                <p className="text-sm text-[#1F1F1F]/70">Contact us at <a href="mailto:hello@jackore.com" className="text-[#1F1F1F] underline underline-offset-4 decoration-[#E5E2DC] hover:decoration-[#1F1F1F] transition-colors">hello@jackore.com</a> with photos of the issue. We&rsquo;ll assess remotely and arrange collection or advise on a local solution where possible.</p>
              </div>
              <div>
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] block mb-1">Turnaround</span>
                <p className="text-sm text-[#1F1F1F]/70">Most repairs are completed within 2&ndash;4 weeks from the date we receive your chest at our workshop.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">Things to Avoid</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Harsh chemical cleaners, silicone-based sprays, or furniture polish</li>
              <li>Dragging the chest across floors &mdash; always lift to move</li>
              <li>Placing hot items directly on the surface without protection</li>
              <li>Excessive weight on the lid when open</li>
            </ul>
          </section>

          <section>
            <p>Questions about caring for your Jackoré chest? Reach out to us at <a href="mailto:hello@jackore.com" className="text-[#1F1F1F] underline underline-offset-4 decoration-[#E5E2DC] hover:decoration-[#1F1F1F] transition-colors">hello@jackore.com</a> &mdash; we&rsquo;re always happy to help.</p>
          </section>
        </div>
      </div>
    </div>
  )
}
