import { useTranslation } from 'react-i18next'

export const PrivacyPage = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[800px] mx-auto px-6 md:px-12 py-24 md:py-32">
        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('privacyPage.legal')}</p>
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-12">{t('privacyPage.title')}</h1>

        <div className="space-y-10 font-serif text-[15px] text-[#1F1F1F]/70 leading-[1.9]">
          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s1Title')}</h2>
            <p>{t('privacyPage.s1Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s2Title')}</h2>
            <p className="mb-3">{t('privacyPage.s2Intro')}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s2Identity')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s2Delivery')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s2Order')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s2Technical')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s2Communication')}</strong></li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s3Title')}</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>{t('privacyPage.s3Item1')}</li>
              <li>{t('privacyPage.s3Item2')}</li>
              <li>{t('privacyPage.s3Item3')}</li>
              <li>{t('privacyPage.s3Item4')}</li>
              <li>{t('privacyPage.s3Item5')}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s4Title')}</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s4Contract')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s4Consent')}</strong></li>
              <li><strong className="text-[#1F1F1F]">{t('privacyPage.s4Legitimate')}</strong></li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s5Title')}</h2>
            <p>{t('privacyPage.s5Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s6Title')}</h2>
            <p>{t('privacyPage.s6Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s7Title')}</h2>
            <p className="mb-3">{t('privacyPage.s7Intro')}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>{t('privacyPage.s7Access')}</li>
              <li>{t('privacyPage.s7Correction')}</li>
              <li>{t('privacyPage.s7Deletion')}</li>
              <li>{t('privacyPage.s7Object')}</li>
              <li>{t('privacyPage.s7Portability')}</li>
              <li>{t('privacyPage.s7Withdraw')}</li>
            </ul>
            <p className="mt-3">{t('privacyPage.s7Contact')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s8Title')}</h2>
            <p>{t('privacyPage.s8Text')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('privacyPage.s9Title')}</h2>
            <p>{t('privacyPage.s9Text')}</p>
          </section>

          <p className="text-[#8A8582] text-sm pt-8 border-t border-[#E5E2DC]">{t('privacyPage.lastUpdated')}</p>
        </div>
      </div>
    </div>
  )
}
