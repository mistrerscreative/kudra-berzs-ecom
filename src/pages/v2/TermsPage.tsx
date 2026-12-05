import { useTranslation } from 'react-i18next'

export const TermsPage = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[800px] mx-auto px-6 md:px-12 py-24 md:py-32">
        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('termsPage.legal')}</p>
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-12">{t('termsPage.title')}</h1>

        <div className="space-y-10 font-serif text-[15px] text-[#1F1F1F]/70 leading-[1.9]">
          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s1Title')}</h2>
            <p>{t('termsPage.s1Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s2Title')}</h2>
            <p>{t('termsPage.s2Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s3Title')}</h2>
            <p>{t('termsPage.s3Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s4Title')}</h2>
            <p>{t('termsPage.s4Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s5Title')}</h2>
            <p>{t('termsPage.s5Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s6Title')}</h2>
            <p>{t('termsPage.s6Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s7Title')}</h2>
            <p>{t('termsPage.s7Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('termsPage.s8Title')}</h2>
            <p>{t('termsPage.s8Text')}</p>
          </section>

          <p className="text-[#8A8582] text-sm pt-8 border-t border-[#E5E2DC]">{t('termsPage.lastUpdated')}</p>
        </div>
      </div>
    </div>
  )
}
