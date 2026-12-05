export interface ProductData {
  slug: string
  name: string
  collection: string
  price: string
  material: string
  images: string[]
  description: string[]
  details: { label: string; value: string }[]
  relatedSlugs: string[]
}

export const products: ProductData[] = [
  {
    slug: 'cabin-chest',
    name: 'The Cabin Chest',
    collection: 'Travel Essentials Collection',
    price: '$2,200',
    material: 'Baltic Oak',
    images: [
      '/collection-c/main-chest-holder.png',
      '/collection-c/chet-c1.png',
      '/collection-c/chet-c2.png',
      '/collection-c/chet-c3.png',
    ],
    description: [
      'Our signature silhouette — a clean-lined chest in natural Baltic oak with hand-forged brass clasps and a velvet-lined interior. Built for those who believe every departure deserves ceremony and every return deserves a place to rest what matters most.',
      'Each chest is shaped from air-dried hardwood, joined without screws or nails using traditional dovetail joinery, and finished with natural lacquers that take three weeks to cure. The brass hardware is hand-cast from moulds modelled on 18th-century originals and left uncoated to develop a living patina.',
      'No two pieces are alike. The grain, the knots, the subtle colour variations — these are the signatures of a material that was once alive and a craftsman who shaped it by hand.',
    ],
    details: [
      { label: 'Dimensions', value: '600 × 1000 × 500 mm' },
      { label: 'Weight', value: '12 kg' },
      { label: 'Wood', value: 'Baltic oak, air-dried 6+ months' },
      { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
      { label: 'Hardware', value: 'Hand-cast solid brass, uncoated' },
      { label: 'Finish', value: 'Natural lacquer, 3-week cure' },
      { label: 'Interior', value: 'Unbleached linen lining' },
    ],
    relatedSlugs: ['classic-voyager', 'sovereign', 'diplomat'],
  },
  {
    slug: 'classic-voyager',
    name: 'The Classic Voyager',
    collection: 'Travel Essentials Collection',
    price: '$2,200',
    material: 'Baltic Oak',
    images: [
      '/chest 1.png',
      '/collection-c/chet-c1.png',
      '/collection-c/main-chest-holder.png',
      '/collection-c/chet-c3.png',
    ],
    description: [
      'Our signature silhouette — a clean-lined chest in natural oak with hand-forged brass clasps and a velvet-lined interior designed for those who believe every departure deserves ceremony.',
      'Shaped from air-dried Baltic oak and joined without screws or nails using traditional dovetail joinery. The brass fittings are hand-cast from moulds modelled on 18th-century originals, left uncoated so they develop a warm, living patina over years of use.',
      'The Classic Voyager is where our story began — a single prototype in a small Baltic workshop that set the standard for everything that followed.',
    ],
    details: [
      { label: 'Dimensions', value: '550 × 950 × 450 mm' },
      { label: 'Weight', value: '11 kg' },
      { label: 'Wood', value: 'Baltic oak, air-dried 6+ months' },
      { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
      { label: 'Hardware', value: 'Hand-forged brass clasps' },
      { label: 'Finish', value: 'Natural lacquer, 3-week cure' },
      { label: 'Interior', value: 'Velvet-lined' },
    ],
    relatedSlugs: ['cabin-chest', 'diplomat', 'sovereign'],
  },
  {
    slug: 'sovereign',
    name: 'The Sovereign',
    collection: 'Heritage Collection',
    price: '$3,400',
    material: 'Dark Walnut',
    images: [
      '/chest 2.png',
      '/collection-h/chet-h1.png',
      '/collection-h/main-chest-holder-h.png',
      '/collection-h/chet-h2.png',
    ],
    description: [
      'A commanding full-size trunk with deep-relief carvings inspired by Baltic folk motifs — every panel tells a story passed down through generations of woodworkers.',
      'Crafted from dark walnut, hand-selected for its rich, warm grain. Each carving is executed freehand by a single artisan over the course of several weeks, ensuring no two Sovereign chests bear the same pattern.',
      'The Sovereign is our most ambitious piece — a statement of heritage and permanence, built to anchor a room and carry meaning across generations.',
    ],
    details: [
      { label: 'Dimensions', value: '700 × 1200 × 550 mm' },
      { label: 'Weight', value: '18 kg' },
      { label: 'Wood', value: 'Dark walnut, air-dried 8+ months' },
      { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
      { label: 'Hardware', value: 'Antique brass hinges, hand-cast' },
      { label: 'Finish', value: 'Dark walnut stain, hand-rubbed oil' },
      { label: 'Interior', value: 'Unbleached linen lining' },
    ],
    relatedSlugs: ['classic-voyager', 'diplomat', 'cabin-chest'],
  },
  {
    slug: 'diplomat',
    name: 'The Diplomat',
    collection: 'Travel Essentials Collection',
    price: '$2,800',
    material: 'Natural Cherry',
    images: [
      '/chest 3.png',
      '/collection-c/chet-c2.png',
      '/collection-c/main-chest-holder.png',
      '/collection-c/chet-c1.png',
    ],
    description: [
      'A deeper-bodied trunk with reinforced leather corners and double-hinged lid, conceived for extended stays where one must arrive with everything in perfect order.',
      'Built from natural cherry — a wood prized for its warm reddish tone that deepens beautifully with age and light exposure. The leather reinforcements are cut from full-grain hide and hand-stitched with waxed linen thread.',
      'The Diplomat speaks to a certain kind of traveller: one who values substance over speed, who understands that how you carry your things says as much as the things themselves.',
    ],
    details: [
      { label: 'Dimensions', value: '650 × 1100 × 500 mm' },
      { label: 'Weight', value: '14 kg' },
      { label: 'Wood', value: 'Natural cherry, air-dried 6+ months' },
      { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
      { label: 'Hardware', value: 'Double-hinge brass, leather corners' },
      { label: 'Finish', value: 'Natural oil finish, hand-rubbed' },
      { label: 'Interior', value: 'Velvet-lined with cedar tray' },
    ],
    relatedSlugs: ['classic-voyager', 'sovereign', 'cabin-chest'],
  },
  {
    slug: 'signature-chest',
    name: 'The Signature Chest',
    collection: 'Featured Piece',
    price: '$2,999',
    material: 'Baltic Oak',
    images: [
      '/sign-chest.png',
      '/signature-chest.png',
      '/collection-c/main-chest-holder.png',
      '/collection-h/main-chest-holder-h.png',
    ],
    description: [
      'Natural hardwood, hand-cast brass hardware, and traditional lacquer finishing. Each piece is individually numbered and made to order — a statement of craft that anchors any room it enters.',
      'The Signature Chest represents the pinnacle of our workshop\'s art. Built from air-dried Baltic oak selected for exceptional grain character, every surface is hand-planed to a silk finish before receiving multiple coats of natural lacquer, each cured over three weeks.',
      'Hand-cast brass hardware, modelled on 18th-century originals, is left uncoated to develop a living patina unique to each owner. The interior is lined in unbleached linen, with a removable cedar tray for delicate items. Traditional dovetail joinery throughout — no screws, no nails, no compromise.',
    ],
    details: [
      { label: 'Dimensions', value: '750 × 1300 × 600 mm' },
      { label: 'Weight', value: '22 kg' },
      { label: 'Wood', value: 'Baltic oak, air-dried 8+ months' },
      { label: 'Joinery', value: 'Hand-cut dovetail, no fasteners' },
      { label: 'Hardware', value: 'Hand-cast solid brass, uncoated' },
      { label: 'Finish', value: 'Natural lacquer, 3-week cure' },
      { label: 'Interior', value: 'Unbleached linen with cedar tray' },
    ],
    relatedSlugs: ['classic-voyager', 'sovereign', 'diplomat'],
  },
]

export function getProductBySlug(slug: string): ProductData | undefined {
  return products.find((p) => p.slug === slug)
}

export function addProduct(product: ProductData): void {
  products.push(product)
}

export function getProductsBySlug(slugs: string[]): ProductData[] {
  return slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean) as ProductData[]
}
