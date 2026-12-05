import { useTranslation } from 'react-i18next'
import {
  BuilderSelections,
  WOOD_OPTIONS,
  PROCESSING_OPTIONS,
  EXTERIOR_FINISH_OPTIONS,
  INTERIOR_OPTIONS,
  PERSONALIZATION_OPTIONS,
  PACKAGING_OPTIONS,
} from '../../types/Builder.types'
import { ReviewRow } from './ReviewRow'

interface ReviewModalProps {
  selections: BuilderSelections
  submitting: boolean
  regError: string
  onClose: () => void
  onApprove: () => void
  selectedImage?: string | null
}

function getLabel(options: { value: string; label: string }[], val: string | null) {
  return options.find((o) => o.value === val)?.label ?? '\u2014'
}

export function ReviewModal({ selections, submitting, regError, onClose, onApprove, selectedImage }: ReviewModalProps) {
  const { t } = useTranslation()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white p-8 md:p-10 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3">{t('review.review')}</p>
        <h3 className="text-2xl font-serif font-light tracking-wide text-[#1F1F1F] mb-2">
          {t('review.yourDesign')}
        </h3>
        <p className="font-serif text-sm text-[#8A8582] mb-8">
          {t('review.confirmDetails')}
        </p>

        <div className="border border-[#E5E2DC] p-6 mb-4 space-y-3">
          <ReviewRow label={t('review.material')} value={getLabel(WOOD_OPTIONS, selections.wood)} color={WOOD_OPTIONS.find((o) => o.value === selections.wood)?.preview} />
          <ReviewRow label={t('review.processing')} value={getLabel(PROCESSING_OPTIONS, selections.processing)} />
          <ReviewRow label={t('review.exterior')} value={getLabel(EXTERIOR_FINISH_OPTIONS, selections.exteriorFinish)} />
          <ReviewRow label={t('review.interior')} value={getLabel(INTERIOR_OPTIONS, selections.interior)} />
          <ReviewRow label={t('review.personalization')} value={getLabel(PERSONALIZATION_OPTIONS, selections.personalization)} />
          <ReviewRow label={t('review.packaging')} value={getLabel(PACKAGING_OPTIONS, selections.packaging)} />
          {selections.specialRequests.trim() && (
            <div className="pt-3 border-t border-[#E5E2DC]">
              <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">{t('review.specialRequests')}</p>
              <p className="font-serif text-sm text-[#1F1F1F]">{selections.specialRequests}</p>
            </div>
          )}
        </div>

        {/* Selected design preview */}
        {selectedImage && (
          <div className="border border-[#E5E2DC] p-4 mb-4">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">{t('review.selectedDesign')}</p>
            <img src={selectedImage} alt="Your selected chest design" className="w-full h-auto object-contain" />
          </div>
        )}

        <div className="border border-[#E5E2DC] p-6 mb-6">
          <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('review.contact')}</p>
          <p className="font-serif text-[#1F1F1F]">{selections.contact.name}</p>
          <p className="font-serif text-sm text-[#8A8582]">{selections.contact.email}</p>
          <p className="font-serif text-sm text-[#8A8582]">{selections.contact.phone}</p>
          {selections.contact.country && <p className="font-serif text-sm text-[#8A8582]">{selections.contact.country}</p>}
        </div>

        <p className="font-serif text-xs text-[#8A8582] text-center mb-6">
          {t('review.contactWithin24h')}
        </p>

        {regError && <p className="mb-4 font-serif text-sm text-red-600 text-center">{regError}</p>}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-[#E5E2DC] py-4 text-[11px] font-sans tracking-[0.25em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors duration-300"
          >
            {t('review.edit')}
          </button>
          <button
            onClick={onApprove}
            disabled={submitting}
            className="flex-1 bg-[#1F1F1F] text-white py-4 text-[11px] font-sans tracking-[0.25em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50"
          >
            {submitting ? t('review.submitting') : t('review.approveSubmit')}
          </button>
        </div>
      </div>
    </div>
  )
}
