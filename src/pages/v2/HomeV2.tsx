import { HeroSection } from '../../components/home/HeroSection'
import { PillarsSection, StorySection } from '../../components/home/PhilosophySection'
import { CTASection } from '../../components/home/CTASection'
import { CollectionShowcase } from '../../components/home/CollectionShowcase'
import { CraftsmanshipSection } from '../../components/home/CraftsmanshipSection'
import { TestimonialsSection } from '../../components/home/TestimonialsSection'
import { NewsSection } from '../../components/home/NewsSection'

export const HomeV2 = () => {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <HeroSection />
      <PillarsSection />
      <CTASection />
      <CollectionShowcase />
      <CraftsmanshipSection />
      <StorySection />
      <TestimonialsSection />
      <NewsSection />
    </div>
  )
}
