import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Reveal } from '../shared/Reveal'
import type { Product } from '../../types/Product.types'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price)
}

interface RelatedProductsProps {
  products: Product[]
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  const { t } = useTranslation()
  if (products.length === 0) return null

  return (
    <section className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 py-24 md:py-32 border-t border-[#E5E2DC]">
      <Reveal className="mb-12">
        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('productPage.youMayAlsoLike')}</p>
      </Reveal>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((related, i) => (
          <Reveal key={related.slug} delay={i * 100}>
            <Link to={`/v2/products/${related.slug}`} className="group block">
              <div className="aspect-square bg-[#EDEAE5] overflow-hidden mb-4 flex items-center justify-center p-6">
                <img
                  src={related.images[0]}
                  alt={related.name}
                  className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <h3 className="font-sans text-[12px] tracking-[0.15em] uppercase text-[#1F1F1F] mb-1">{related.name}</h3>
              <p className="font-serif text-[13px] text-[#8A8582] leading-relaxed mb-2">{related.material}</p>
              <p className="font-serif text-lg text-[#1F1F1F]">{formatPrice(related.price)}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
