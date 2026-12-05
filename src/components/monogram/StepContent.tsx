import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BuilderStep,
  BuilderSelections,
  WOOD_OPTIONS,
  PROCESSING_OPTIONS,
  EXTERIOR_FINISH_OPTIONS,
  INTERIOR_OPTIONS,
  PERSONALIZATION_OPTIONS,
  PACKAGING_OPTIONS,
} from '../../types/Builder.types'
import { OptionCard } from './OptionCard'
import { StepHeader } from './StepHeader'

export type AccountMode = 'guest' | 'register'

export const INPUT_CLS = 'w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] placeholder-[#8A8582]/60 focus:border-[#1F1F1F] focus:outline-none transition-colors duration-300'

export interface StepContentProps {
  step: BuilderStep
  selections: BuilderSelections
  onSelect: (key: keyof BuilderSelections, value: string) => void
  onContactChange: (key: keyof BuilderSelections['contact'], value: string) => void
  accountMode: AccountMode
  onAccountModeChange: (mode: AccountMode) => void
  regPassword: string
  regConfirm: string
  onRegPasswordChange: (v: string) => void
  onRegConfirmChange: (v: string) => void
  isLoggedIn: boolean
  onNext: () => void
  onSubmit: () => void
  canProceed: boolean
  submitting: boolean
  isGenerating: boolean
  generatedImages: string[]
  generationError: string
  selectedImage: string | null
  onGenerate: () => void
  onSelectImage: (img: string | null) => void
  aiModel: string
  onAiModelChange: (v: string) => void
}

export function StepContent({
  step, selections, onSelect, onContactChange,
  accountMode, onAccountModeChange,
  regPassword, regConfirm, onRegPasswordChange, onRegConfirmChange,
  isLoggedIn, onNext, onSubmit, canProceed, submitting,
  isGenerating, generatedImages, generationError, selectedImage,
  onGenerate, onSelectImage,
}: StepContentProps) {
  const { t } = useTranslation()
  const passwordMismatch = regConfirm.length > 0 && regPassword !== regConfirm
  const passwordTooShort = regPassword.length > 0 && regPassword.length < 6
  const hasResults = generatedImages.length > 0
  const needsImageSelection = hasResults && !selectedImage

  // Check if a note field is required but empty — for showing inline validation
  const noteRequired = (
    (step === 2 && selections.processing !== null && !selections.carvingNote.trim()) ||
    (step === 3 && selections.exteriorFinish === 'decorative-print' && !selections.printNote.trim()) ||
    (step === 5 && selections.personalization !== null && selections.personalization !== 'none' && !selections.engravingNote.trim()) ||
    (step === 6 && selections.packaging === 'premium' && !selections.packagingNote.trim())
  )

  const TOTAL = 8
  const navButton: ReactNode = step < TOTAL ? (
    <div className="flex flex-col items-end gap-1.5">
      <button
        onClick={onNext}
        disabled={!canProceed}
        className="shrink-0 bg-[#1F1F1F] text-white px-6 sm:px-8 py-2.5 sm:py-3 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {t('stepContent.nextStep')}
      </button>
      {noteRequired && (
        <p className="font-serif text-xs text-[#B5956B]">{t('stepContent.fillDescription')}</p>
      )}
    </div>
  ) : (
    <div className="flex flex-col items-end gap-1.5">
      <button
        onClick={onSubmit}
        disabled={!canProceed || submitting || needsImageSelection}
        className="shrink-0 bg-[#1F1F1F] text-white px-6 sm:px-8 py-2.5 sm:py-3 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {t('stepContent.reviewSubmit')}
      </button>
      {needsImageSelection && (
        <p className="font-serif text-xs text-amber-600">{t('stepContent.selectDesignWarning')}</p>
      )}
    </div>
  )

  switch (step) {
    /* ─── Step 1: Base Material ─── */
    case 1:
      return (
        <div>
          <StepHeader title="Base Material" subtitle="Select the type of wood for your chest" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {WOOD_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.wood === opt.value} onSelect={(v) => onSelect('wood', v)} />
            ))}
          </div>
        </div>
      )

    /* ─── Step 2: Processing Type ─── */
    case 2:
      return (
        <div>
          <StepHeader title="Processing Type" subtitle="Define the level of design complexity" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {PROCESSING_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.processing === opt.value} onSelect={(v) => onSelect('processing', v)} />
            ))}
          </div>
          {selections.processing && (
            <div className="mt-6 pt-6 border-t border-[#E5E2DC]" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2 block">
                {t('stepContent.describeCarvingLabel')} <span className="text-[#B5956B]">*</span>
              </label>
              <textarea
                value={selections.carvingNote}
                onChange={(e) => onSelect('carvingNote', e.target.value)}
                placeholder={t('stepContent.describeCarvingPlaceholder')}
                rows={3}
                className={`${INPUT_CLS} resize-none ${!selections.carvingNote.trim() ? 'border-[#B5956B]/40' : ''}`}
              />
              <p className="mt-1.5 font-serif text-xs text-[#8A8582]/70">{t('stepContent.describeCarvingHint')}</p>
            </div>
          )}
        </div>
      )

    /* ─── Step 3: Exterior Finish ─── */
    case 3:
      return (
        <div>
          <StepHeader title="Exterior Finish" subtitle="Determine the outer look of your chest" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {EXTERIOR_FINISH_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.exteriorFinish === opt.value} onSelect={(v) => onSelect('exteriorFinish', v)} />
            ))}
          </div>
          {selections.exteriorFinish === 'decorative-print' && (
            <div className="mt-6 pt-6 border-t border-[#E5E2DC]" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2 block">
                {t('stepContent.describePrintLabel')} <span className="text-[#B5956B]">*</span>
              </label>
              <textarea
                value={selections.printNote}
                onChange={(e) => onSelect('printNote', e.target.value)}
                placeholder={t('stepContent.describePrintPlaceholder')}
                rows={3}
                className={`${INPUT_CLS} resize-none ${!selections.printNote.trim() ? 'border-[#B5956B]/40' : ''}`}
              />
              <p className="mt-1.5 font-serif text-xs text-[#8A8582]/70">{t('stepContent.describePrintHint')}</p>
            </div>
          )}
        </div>
      )

    /* ─── Step 4: Interior Lining ─── */
    case 4:
      return (
        <div>
          <StepHeader title="Interior Lining" subtitle="Select the internal aesthetics and feel" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {INTERIOR_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.interior === opt.value} onSelect={(v) => onSelect('interior', v)} />
            ))}
          </div>
        </div>
      )

    /* ─── Step 5: Personalization ─── */
    case 5:
      return (
        <div>
          <StepHeader title="Personalization" subtitle="Add uniqueness with engraving" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {PERSONALIZATION_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.personalization === opt.value} onSelect={(v) => onSelect('personalization', v)} />
            ))}
          </div>
          {selections.personalization && selections.personalization !== 'none' && (
            <div className="mt-6 pt-6 border-t border-[#E5E2DC]" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2 block">
                {t('stepContent.describeEngravingLabel')} <span className="text-[#B5956B]">*</span>
              </label>
              <textarea
                value={selections.engravingNote}
                onChange={(e) => onSelect('engravingNote', e.target.value)}
                placeholder={t('stepContent.describeEngravingPlaceholder')}
                rows={3}
                className={`${INPUT_CLS} resize-none ${!selections.engravingNote.trim() ? 'border-[#B5956B]/40' : ''}`}
              />
              <p className="mt-1.5 font-serif text-xs text-[#8A8582]/70">{t('stepContent.describeEngravingHint')}</p>
            </div>
          )}
        </div>
      )

    /* ─── Step 6: Packaging ─── */
    case 6:
      return (
        <div>
          <StepHeader title="Packaging" subtitle="Choose your presentation level" action={navButton} />
          <div className="grid grid-cols-2 gap-4">
            {PACKAGING_OPTIONS.map((opt) => (
              <OptionCard key={opt.value} option={opt} isSelected={selections.packaging === opt.value} onSelect={(v) => onSelect('packaging', v)} />
            ))}
          </div>
          {selections.packaging === 'premium' && (
            <div className="mt-6 pt-6 border-t border-[#E5E2DC]" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
              <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2 block">
                {t('stepContent.describePackagingLabel')} <span className="text-[#B5956B]">*</span>
              </label>
              <textarea
                value={selections.packagingNote}
                onChange={(e) => onSelect('packagingNote', e.target.value)}
                placeholder={t('stepContent.describePackagingPlaceholder')}
                rows={3}
                className={`${INPUT_CLS} resize-none ${!selections.packagingNote.trim() ? 'border-[#B5956B]/40' : ''}`}
              />
              <p className="mt-1.5 font-serif text-xs text-[#8A8582]/70">{t('stepContent.describePackagingHint')}</p>
            </div>
          )}
        </div>
      )

    /* ─── Step 7: AI Visualization ─── */
    case 7:
      return (
        <div>
          <StepHeader title="AI Visualization" subtitle="Generate a photorealistic preview of your chest" action={navButton} />

          {/* Contact form — needed for generation */}
          {!isLoggedIn && (
            <>
              <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-4">Your Details</p>
              <div className="space-y-6 mb-8">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.nameLabel')}</label>
                    <input type="text" value={selections.contact.name} onChange={(e) => onContactChange('name', e.target.value)} placeholder={t('stepContent.namePlaceholder')} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.emailLabel')}</label>
                    <input type="email" value={selections.contact.email} onChange={(e) => onContactChange('email', e.target.value)} placeholder={t('stepContent.emailPlaceholder')} className={INPUT_CLS} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.phoneLabel')}</label>
                    <input type="tel" value={selections.contact.phone} onChange={(e) => onContactChange('phone', e.target.value)} placeholder={t('stepContent.phonePlaceholder')} className={INPUT_CLS} />
                  </div>
                  <div>
                    <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.countryLabel')}</label>
                    <input type="text" value={selections.contact.country} onChange={(e) => onContactChange('country', e.target.value)} placeholder={t('stepContent.countryPlaceholder')} className={INPUT_CLS} />
                  </div>
                </div>
              </div>
            </>
          )}

          {isLoggedIn && (
            <div className="mb-8 flex items-center gap-3 border border-[#E5E2DC] p-4">
              <div className="w-8 h-8 rounded-full border border-[#1F1F1F] flex items-center justify-center">
                <svg className="w-4 h-4 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </div>
              <div>
                <p className="font-sans text-sm text-[#1F1F1F]">{t('stepContent.signedInAs', { email: selections.contact.email })}</p>
                <p className="font-serif text-xs text-[#8A8582]">{t('stepContent.detailsPreFilled')}</p>
              </div>
            </div>
          )}

          {/* AI Generation Section */}
          <div className="pt-6 border-t border-[#E5E2DC]">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('stepContent.aiPreview')}</p>
            <p className="font-serif text-sm text-[#8A8582] mb-5">
              {t('stepContent.aiPreviewDesc')}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              <button
                disabled={isGenerating}
                onClick={onGenerate}
                className="group flex items-center justify-center gap-2 bg-[#B5956B] text-white px-5 py-2.5 text-[11px] font-sans tracking-[0.2em] uppercase hover:bg-[#A08050] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isGenerating ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('stepContent.generating')}
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l1.09 3.36L16.5 6.5l-3.36 1.09L12 11l-1.14-3.41L7.5 6.5l3.36-1.14L12 2Zm6 8l.72 2.22L21 12.94l-2.28.72L18 16l-.72-2.34L15 12.94l2.28-.72L18 10ZM7 14l.54 1.66L9.2 16.2l-1.66.54L7 18.4l-.54-1.66L4.8 16.2l1.66-.54L7 14Z" />
                    </svg>
                    {hasResults ? t('stepContent.regenerate') : t('stepContent.generateMyDesign')}
                  </>
                )}
              </button>
            </div>

            {/* Error */}
            {generationError && !isGenerating && (
              <div className="mb-6 border border-red-200 bg-red-50 p-4" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
                <p className="font-serif text-sm text-red-700 mb-2">{generationError}</p>
                <button onClick={onGenerate} className="text-[11px] font-sans tracking-[0.2em] uppercase text-red-700 border border-red-300 px-3 py-1.5 hover:bg-red-100 transition-colors">
                  {t('stepContent.tryAgain')}
                </button>
              </div>
            )}

            {/* Generating spinner — mobile only */}
            {isGenerating && (
              <div className="md:hidden py-8 flex flex-col items-center gap-3" style={{ animation: 'v2-fadeIn 0.3s ease both' }}>
                <div className="w-10 h-10 border-2 border-[#E5E2DC] border-t-[#B5956B] rounded-full animate-spin" />
                <p className="font-serif text-sm text-[#8A8582]">{t('stepContent.generating')}</p>
                <p className="font-sans text-[10px] tracking-[0.15em] uppercase text-[#8A8582]/60">{t('monogram.mayTake')}</p>
              </div>
            )}

            {/* Generated images grid — mobile only */}
            {hasResults && !isGenerating && (
              <div className="md:hidden mt-6" style={{ animation: 'v2-fadeSlideUp 0.4s ease both' }}>
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">
                  {t('monogram.selectPreview', { count: generatedImages.length })}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {generatedImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => onSelectImage(selectedImage === img ? null : img)}
                      className={`relative w-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedImage === img
                          ? 'border-[#B5956B] shadow-lg'
                          : 'border-[#E5E2DC] hover:border-[#8A8582]'
                      }`}
                    >
                      <img src={img} alt={`Preview ${i + 1}`} className="w-full h-auto object-contain" />
                      {selectedImage === img && (
                        <div className="absolute inset-0 bg-[#B5956B]/10 flex items-center justify-center">
                          <div className="w-8 h-8 rounded-full bg-[#B5956B] flex items-center justify-center shadow-md">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </div>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 text-[9px] font-sans tracking-[0.1em] uppercase bg-black/60 px-1.5 py-0.5 text-white">
                        {i + 1}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[10px] font-sans tracking-[0.15em] uppercase text-[#8A8582]">
                  {selectedImage ? t('stepContent.designSelected') : t('stepContent.tapToSelect')}
                </p>
              </div>
            )}

            {/* Results hint — desktop only */}
            {hasResults && !isGenerating && (
              <p className="hidden md:block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mt-2">
                {selectedImage ? t('stepContent.previewSelected') : t('stepContent.selectFromPanel')}
              </p>
            )}
          </div>
        </div>
      )

    /* ─── Step 8: Finalization ─── */
    case 8:
      return (
        <div>
          <StepHeader title="Finalization" subtitle="Confirm your configuration and submit" action={navButton} />

          {/* Account mode — only if not logged in */}
          {!isLoggedIn && (
            <div className="mb-8 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onAccountModeChange('guest')}
                className={`border p-4 text-left transition-all duration-300 ${
                  accountMode === 'guest' ? 'border-[#1F1F1F] bg-[#1F1F1F]/[0.03]' : 'border-[#E5E2DC] hover:border-[#8A8582]'
                }`}
              >
                <p className="font-sans text-sm text-[#1F1F1F]">{t('stepContent.continueAsGuest')}</p>
                <p className="font-serif text-xs text-[#8A8582] mt-1">{t('stepContent.guestSubtitle')}</p>
              </button>
              <button
                type="button"
                onClick={() => onAccountModeChange('register')}
                className={`border p-4 text-left transition-all duration-300 ${
                  accountMode === 'register' ? 'border-[#1F1F1F] bg-[#1F1F1F]/[0.03]' : 'border-[#E5E2DC] hover:border-[#8A8582]'
                }`}
              >
                <p className="font-sans text-sm text-[#1F1F1F]">{t('stepContent.createAccount')}</p>
                <p className="font-serif text-xs text-[#8A8582] mt-1">{t('stepContent.accountSubtitle')}</p>
              </button>
            </div>
          )}

          {!isLoggedIn && accountMode === 'register' && (
            <div className="grid grid-cols-2 gap-6 mb-8 pb-8 border-b border-[#E5E2DC]">
              <div>
                <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.passwordLabel')}</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => onRegPasswordChange(e.target.value)}
                  placeholder={t('stepContent.passwordPlaceholder')}
                  className={`${INPUT_CLS} ${passwordTooShort ? 'border-red-400' : ''}`}
                />
                {passwordTooShort && <p className="mt-1 font-serif text-xs text-red-500">{t('stepContent.passwordTooShort')}</p>}
              </div>
              <div>
                <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.confirmLabel')}</label>
                <input
                  type="password"
                  value={regConfirm}
                  onChange={(e) => onRegConfirmChange(e.target.value)}
                  placeholder={t('stepContent.confirmPlaceholder')}
                  className={`${INPUT_CLS} ${passwordMismatch ? 'border-red-400' : ''}`}
                />
                {passwordMismatch && <p className="mt-1 font-serif text-xs text-red-500">{t('stepContent.passwordsMismatch')}</p>}
              </div>
            </div>
          )}

          {/* Configuration Summary */}
          <div className="space-y-4 mb-8">
            <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Your Configuration</p>
            <div className="border border-[#E5E2DC] divide-y divide-[#E5E2DC]">
              {selections.wood && (
                <SummaryRow label="Material" value={WOOD_OPTIONS.find((o) => o.value === selections.wood)?.label ?? selections.wood} />
              )}
              {selections.processing && (
                <SummaryRow label="Processing" value={PROCESSING_OPTIONS.find((o) => o.value === selections.processing)?.label ?? selections.processing} />
              )}
              {selections.exteriorFinish && (
                <SummaryRow label="Exterior" value={EXTERIOR_FINISH_OPTIONS.find((o) => o.value === selections.exteriorFinish)?.label ?? selections.exteriorFinish} />
              )}
              {selections.interior && (
                <SummaryRow label="Interior" value={INTERIOR_OPTIONS.find((o) => o.value === selections.interior)?.label ?? selections.interior} />
              )}
              {selections.personalization && (
                <SummaryRow label="Personalization" value={PERSONALIZATION_OPTIONS.find((o) => o.value === selections.personalization)?.label ?? selections.personalization} />
              )}
              {selections.packaging && (
                <SummaryRow label="Packaging" value={PACKAGING_OPTIONS.find((o) => o.value === selections.packaging)?.label ?? selections.packaging} />
              )}
            </div>

            {selectedImage && (
              <div className="mt-6">
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-3">Selected Design</p>
                <div className="w-48 border border-[#E5E2DC] overflow-hidden">
                  <img src={selectedImage} alt="Selected design" className="w-full h-auto object-contain" />
                </div>
              </div>
            )}
          </div>

          <p className="font-serif text-sm text-[#8A8582] leading-relaxed">
            Review your selections above. Click &quot;Review & Submit&quot; to confirm and send your order to our workshop.
          </p>
        </div>
      )
  }
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{label}</span>
      <span className="font-serif text-sm text-[#1F1F1F]">{value}</span>
    </div>
  )
}
