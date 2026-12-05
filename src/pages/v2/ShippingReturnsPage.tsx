import { useTranslation } from 'react-i18next'

export const ShippingReturnsPage = () => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen pt-[7.25rem] bg-[#F8F7F4]">
      <div className="max-w-[800px] mx-auto px-6 md:px-12 py-24 md:py-32">
        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-4">{t('shippingPage.clientServices')}</p>
        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1F1F1F] mb-12">{t('shippingPage.title')}</h1>

        <div className="space-y-10 font-serif text-[15px] text-[#1F1F1F]/70 leading-[1.9]">
          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.deliveryTitle')}</h2>
            <p className="mb-3">{t('shippingPage.deliveryDesc')}</p>
            <div className="bg-[#EDEAE5]/50 border border-[#E5E2DC] p-6 space-y-3">
              <div className="flex justify-between">
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('shippingPage.productionTime')}</span>
                <span className="text-sm text-[#1F1F1F]">{t('shippingPage.productionValue')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('shippingPage.europeanDelivery')}</span>
                <span className="text-sm text-[#1F1F1F]">{t('shippingPage.europeanValue')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('shippingPage.internationalDelivery')}</span>
                <span className="text-sm text-[#1F1F1F]">{t('shippingPage.internationalValue')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('shippingPage.whiteGlove')}</span>
                <span className="text-sm text-[#1F1F1F]">{t('shippingPage.whiteGloveValue')}</span>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.packagingTitle')}</h2>
            <p>{t('shippingPage.packagingDesc')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.shippingCostsTitle')}</h2>
            <p>{t('shippingPage.shippingCostsDesc')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.returnsTitle')}</h2>
            <p className="mb-3">{t('shippingPage.returnsDesc')}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>{t('shippingPage.returnsItem1')}</li>
              <li>{t('shippingPage.returnsItem2')}</li>
              <li>{t('shippingPage.returnsItem3')}</li>
              <li>{t('shippingPage.returnsItem4')}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.damagesTitle')}</h2>
            <p>{t('shippingPage.damagesDesc')}</p>
          </section>

          <section>
            <h2 className="text-lg text-[#1F1F1F] mb-3">{t('shippingPage.careTitle')}</h2>
            <p>{t('shippingPage.careDesc')}</p>
          </section>

          <p className="text-[#8A8582] text-sm pt-8 border-t border-[#E5E2DC]">{t('shippingPage.lastUpdated')}</p>
        </div>
      </div>
    </div>
  )
}
