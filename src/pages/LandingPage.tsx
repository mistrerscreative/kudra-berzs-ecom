import { useRef } from 'react'
import { HeroSection } from '../components/landing/HeroSection'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { ChestBuilder } from '../components/landing/ChestBuilder'
import { InstagramSection } from '../components/landing/InstagramSection'
import { StorySection } from '../components/landing/StorySection'
import { FAQSection } from '../components/landing/FAQSection'
import { CTASection } from '../components/landing/CTASection'

export const LandingPage = () => {
  const builderRef = useRef<HTMLElement>(null)

  const scrollToBuilder = () => {
    builderRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <HeroSection onStartDesigning={scrollToBuilder} />
      <FeaturesSection />
      <div id="builder">
        <ChestBuilder ref={builderRef} />
      </div>
      <InstagramSection />
      <div id="story">
        <StorySection />
      </div>
      <div id="faq">
        <FAQSection />
      </div>
      <CTASection onStartDesigning={scrollToBuilder} />
    </>
  )
}
