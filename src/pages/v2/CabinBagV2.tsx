import { useState } from 'react'
import { ImageGallery } from '../../components/product/ImageGallery'
import { PrivateViewingModal } from '../../components/product/PrivateViewingModal'
import { PrivateViewingSection } from '../../components/product/PrivateViewingSection'
import { Reveal } from '../../components/shared/Reveal'
import { Link } from 'react-router-dom'

const images = [
  '/collection-c/main-chest-holder.png',
  '/collection-c/chet-c1.png',
  '/collection-c/chet-c2.png',
  '/collection-c/chet-c3.png',
]

const relatedProducts = [
  { img: '/collection-h/chet-h1.png', name: 'The Sovereign', story: 'A commanding full-size trunk with deep-relief carvings inspired by Baltic folk motifs — every panel tells a story passed down through generations.', price: '$3,400' },
  { img: '/collection-h/chet-h2.png', name: 'The Chronicle', story: 'Medium-bodied chest with hand-carved narrative scenes across lid and front, finished in dark walnut stain that deepens with age.', price: '$2,800' },
  { img: '/collection-c/chet-c2.png', name: 'The Diplomat', story: 'A deeper-bodied trunk with reinforced leather corners and double-hinged lid, conceived for extended stays where one must arrive with everything in perfect order.', price: '$2,800' },
  { img: '/collection-h/chet-h4.png', name: 'The Keeper', story: 'Compact keepsake chest with intricate lattice carving on all four faces, designed to hold what matters most and be passed from one generation to the next.', price: '$2,400' },
]

const details = [
  { label: 'Dimensions', value: '600 × 1000 × 500 mm' },
  { label: 'Weight', value: '12 kg' },
  { label: 'Wood', value: 'Baltic oak, air-dried 6+ months' },
  { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
  { label: 'Hardware', value: 'Hand-cast solid brass, uncoated' },
  { label: 'Finish', value: 'Natural lacquer, 3-week cure' },
  { label: 'Interior', value: 'Unbleached linen lining' },
]

export const CabinBagV2 = () => {
  const [showPrivateView, setShowPrivateView] = useState(false)

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-0">
        {/* === LEFT — Image Gallery === */}
        <ImageGallery images={images} productName="The Cabin Chest" />

        {/* === RIGHT — Product Info === */}
        <div className="p-8 md:p-12 lg:p-20 flex flex-col justify-center">
          <div className="max-w-lg">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4 animate-v2-fadeIn">
              Travel Essentials Collection
            </p>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light tracking-wide text-[#1F1F1F] mb-4 leading-tight animate-v2-fadeSlideUp">
              The Cabin Chest
            </h1>

            <p className="font-serif text-2xl md:text-3xl text-[#1F1F1F] mb-8">$2,200</p>

            <div className="w-12 h-px bg-[#E5E2DC] mb-8" />

            <p className="font-serif text-lg text-[#1F1F1F]/70 leading-relaxed mb-6">
              Our signature silhouette — a clean-lined chest in natural Baltic oak with hand-forged brass clasps and a velvet-lined interior. Built for those who believe every departure deserves ceremony and every return deserves a place to rest what matters most.
            </p>

            <p className="font-serif text-lg text-[#1F1F1F]/70 leading-relaxed mb-6">
              Each chest is shaped from air-dried hardwood, joined without screws or nails using traditional dovetail joinery, and finished with natural lacquers that take three weeks to cure. The brass hardware is hand-cast from moulds modelled on 18th-century originals and left uncoated to develop a living patina.
            </p>

            <p className="font-serif text-lg text-[#1F1F1F]/70 leading-relaxed mb-10">
              No two pieces are alike. The grain, the knots, the subtle colour variations — these are the signatures of a material that was once alive and a craftsman who shaped it by hand.
            </p>

            <button className="w-full bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 mb-4">
              Purchase
            </button>

            <button
              onClick={() => setShowPrivateView(true)}
              className="w-full border border-[#E5E2DC] text-[#1F1F1F] py-4 font-sans text-[11px] tracking-[0.25em] uppercase hover:border-[#1F1F1F] transition-colors duration-300 mb-10"
            >
              Request a Private Viewing
            </button>

            {/* Details */}
            <div className="space-y-6 border-t border-[#E5E2DC] pt-8">
              {details.map((d) => (
                <div key={d.label} className="flex justify-between items-start gap-4 py-2 border-b border-[#E5E2DC]/50">
                  <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] shrink-0">{d.label}</span>
                  <span className="font-serif text-sm text-[#1F1F1F] text-right">{d.value}</span>
                </div>
              ))}
            </div>

            {/* Shipping */}
            <div className="mt-10 p-6 bg-[#EDEAE5]/50 border border-[#E5E2DC]">
              <p className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">Shipping & Care</p>
              <p className="font-serif text-sm text-[#1F1F1F]/70 leading-relaxed">
                Each chest ships in a custom protective crate with cotton wrapping. White-glove delivery available. We include a natural wax care kit and lifetime structural warranty. Returns accepted within 14 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* === YOU MAY ALSO LIKE === */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#E5E2DC]">
        <Reveal className="mb-12">
          <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">You May Also Like</p>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {relatedProducts.map((product, i) => (
            <Reveal key={product.name} delay={i * 100}>
              <Link to="/v2/products/cabin-chest" className="group block">
                <div className="aspect-square bg-[#EDEAE5] overflow-hidden mb-4 flex items-center justify-center p-6">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
                <h3 className="font-sans text-[12px] tracking-[0.15em] uppercase text-[#1F1F1F] mb-1">{product.name}</h3>
                <p className="font-serif text-[13px] text-[#8A8582] leading-relaxed mb-2 line-clamp-2">{product.story}</p>
                <p className="font-serif text-lg text-[#1F1F1F]">{product.price}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* === PRIVATE VIEWING SECTION === */}
      <PrivateViewingSection onBook={() => setShowPrivateView(true)} />

      {/* === PRIVATE VIEWING MODAL === */}
      {showPrivateView && (
        <PrivateViewingModal
          productSlug="cabin-chest"
          onClose={() => setShowPrivateView(false)}
        />
      )}
    </div>
  )
}
