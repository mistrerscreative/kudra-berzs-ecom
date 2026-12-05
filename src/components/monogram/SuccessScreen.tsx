import { useTranslation } from 'react-i18next'
import {
  BuilderSelections,
  WOOD_OPTIONS,
  PROCESSING_OPTIONS,
  EXTERIOR_FINISH_OPTIONS,
} from '../../types/Builder.types'

type DesignMode = 'steps' | 'free'

interface SuccessScreenProps {
  mode: DesignMode
  orderNumber: string
  selections: BuilderSelections
  onDone: () => void
  designImage?: string | null
}

function getLabel(options: { value: string; label: string }[], val: string | null) {
  return options.find((o) => o.value === val)?.label ?? '\u2014'
}

export function SuccessScreen({ mode, orderNumber, selections, onDone, designImage }: SuccessScreenProps) {
  const { t } = useTranslation()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white p-8 md:p-10 shadow-2xl text-center">
        <button
          onClick={onDone}
          className="absolute right-4 top-4 text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mx-auto mb-6 w-16 h-16 rounded-full border-2 border-[#1F1F1F] flex items-center justify-center">
          <svg className="h-8 w-8 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>

        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3">
          {mode === 'free' ? t('success.designRequestReceived') : t('success.commissionReceived')}
        </p>
        <h3 className="text-3xl font-serif font-light tracking-wide text-[#1F1F1F] mb-2">
          {t('success.thankYou')}
        </h3>
        <p className="font-serif text-[#8A8582] mb-8">
          {mode === 'free' ? t('success.freeSuccessDesc') : t('success.stepsSuccessDesc')}
        </p>

        {orderNumber && (
          <div className="border border-[#E5E2DC] inline-block px-8 py-4 mb-8">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('success.orderNumber')}</p>
            <p className="text-xl font-serif text-[#1F1F1F]">{orderNumber}</p>
          </div>
        )}

        {designImage && (
          <div className="mb-8">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">{t('success.yourSelectedDesign')}</p>
            <div className="border border-[#E5E2DC] overflow-hidden mx-auto max-w-[280px]">
              <img src={designImage} alt="Selected chest design" className="w-full aspect-square object-cover" />
            </div>
          </div>
        )}

        <div className="border border-[#E5E2DC] p-6 mb-8 text-left space-y-5">
          <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{t('success.whatHappensNext')}</p>

          <div className="flex items-start gap-4">
            <span className="w-6 h-6 rounded-full border border-[#E5E2DC] flex items-center justify-center text-[11px] font-sans text-[#8A8582] shrink-0">1</span>
            <div>
              <p className="font-sans text-sm text-[#1F1F1F]">
                {mode === 'free' ? t('success.aiDesignGenerated') : t('success.designConfirmed')}
              </p>
              <p className="font-serif text-xs text-[#8A8582]">
                {mode === 'free'
                  ? t('success.aiDesignGeneratedDesc')
                  : `${getLabel(WOOD_OPTIONS, selections.wood)} wood, ${getLabel(PROCESSING_OPTIONS, selections.processing)} processing, ${getLabel(EXTERIOR_FINISH_OPTIONS, selections.exteriorFinish)} finish`
                }
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="w-6 h-6 rounded-full border border-[#E5E2DC] flex items-center justify-center text-[11px] font-sans text-[#8A8582] shrink-0">2</span>
            <div>
              <p className="font-sans text-sm text-[#1F1F1F]">{t('success.quoteConsultation')}</p>
              <p className="font-serif text-xs text-[#8A8582]">
                {t('success.quoteDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="w-6 h-6 rounded-full border border-[#E5E2DC] flex items-center justify-center text-[11px] font-sans text-[#8A8582] shrink-0">3</span>
            <div>
              <p className="font-sans text-sm text-[#1F1F1F]">{t('success.handcraftedForYou')}</p>
              <p className="font-serif text-xs text-[#8A8582]">
                {t('success.handcraftedDesc')}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onDone}
          className="w-full bg-[#1F1F1F] text-white py-4 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300"
        >
          {t('success.done')}
        </button>
      </div>
    </div>
  )
}
