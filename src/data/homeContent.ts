import type { ReactNode } from 'react'

/* ─── Pillar (Three Principles) ─── */
export interface Pillar {
  num: string
  title: string
  desc: string
  icon: ReactNode
}

/* ─── Product card ─── */
export interface ProductCard {
  img: string
  name: string
  price: string
  material: string
  slug: string
}

export const products: ProductCard[] = [
  { img: '/chest 1.png', name: 'The Classic Voyager', price: '$2,200', material: 'Baltic Oak', slug: 'classic-voyager' },
  { img: '/chest 2.png', name: 'The Sovereign', price: '$3,400', material: 'Dark Walnut', slug: 'sovereign' },
  { img: '/chest 3.png', name: 'The Diplomat', price: '$2,800', material: 'Natural Cherry', slug: 'diplomat' },
]

/* ─── Featured product specs ─── */
export interface Spec {
  label: string
  value: string
}

export const signatureSpecs: Spec[] = [
  { label: 'Wood', value: 'Baltic Oak' },
  { label: 'Joinery', value: 'Dovetail' },
  { label: 'Interior', value: 'Linen' },
]

/* ─── Stats ─── */
export interface Stat {
  value: number
  suffix: string
  label: string
}

export const stats: Stat[] = [
  { value: 200, suffix: '+', label: 'Chests Crafted' },
  { value: 12, suffix: '', label: 'Master Artisans' },
  { value: 40, suffix: '+', label: 'Countries Shipped' },
  { value: 98, suffix: '%', label: 'Client Satisfaction' },
]

/* ─── Testimonials ─── */
export interface Testimonial {
  quote: string
  name: string
  location: string
  initials: string
}

export const testimonials: Testimonial[] = [
  {
    quote: 'The Scandinavian chest is absolutely stunning. The ash wood grain is beautiful and the leather straps feel so premium. It\'s the centerpiece of our bedroom now.',
    name: 'Anna Kowalska',
    location: 'Warsaw, Poland',
    initials: 'AK',
  },
  {
    quote: 'We ordered the Heritage collection in oak for our anniversary. The carved details are breathtaking — you can feel every hour of handwork. Worth every penny.',
    name: 'Marcus Schmidt',
    location: 'Munich, Germany',
    initials: 'MS',
  },
  {
    quote: 'I use the Dark Walnut chest as a wine storage in our living room. Guests always ask about it. The quality is incredible — solid, heavy, real craftsmanship.',
    name: 'Erik Lindgren',
    location: 'Stockholm, Sweden',
    initials: 'EL',
  },
]

/* ─── Story paragraphs ─── */
export const storyParagraphs: string[] = [
  'Twenty years ago, my family gave me a travel chest when we sold our home. It became my companion on journeys around the world, carrying pieces of my life wherever I went.',
  'Over time, life changed and the chest was left behind, forgotten for nearly five years.',
  'One evening, while visiting a friend\u2019s workshop, I saw a chest standing in the corner. Instantly, the memories returned. That moment inspired a new idea \u2014 to revive the tradition of travel chests by combining timeless craftsmanship with modern technology.',
]
