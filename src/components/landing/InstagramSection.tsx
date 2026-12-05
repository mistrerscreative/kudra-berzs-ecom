const galleryImages = [
  { id: 1, src: '/chests/original-front-right.png', alt: 'Oak chest — front right view' },
  { id: 2, src: '/chests/scandinavian-top-left.png', alt: 'Scandinavian white chest' },
  { id: 3, src: '/chests/dark-walnut-collage.png', alt: 'Dark walnut chest — 3 angles' },
  { id: 4, src: '/chests/original-open-interior.png', alt: 'Open chest with interior view' },
  { id: 5, src: '/chests/scandinavian-bottom-right.png', alt: 'Scandinavian chest detail' },
  { id: 6, src: '/chests/original-improved-lock.png', alt: 'Chest with handcrafted lock' },
]

export const InstagramSection = () => {
  return (
    <section className="bg-white px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-4 text-center text-3xl font-bold text-stone-900 sm:text-4xl">
          Follow the Craft
        </h2>
        <p className="mb-12 text-center text-stone-500">
          See real chests being designed and built in our workshop.
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {galleryImages.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-stone-100"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/30" />
              <div className="absolute inset-0 flex items-end p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="rounded-lg bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  {img.alt}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-stone-200 px-8 py-3 font-semibold text-stone-700 transition-colors hover:border-stone-400 hover:bg-stone-50"
          >
            Follow us on Instagram
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
