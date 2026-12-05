import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ContactInfo } from '../../types/Builder.types'

const MATERIAL_SUGGESTIONS = [
  'Glass panels', 'Acrylic / Plexiglass', 'Metal + Wood', 'Leather-wrapped',
  'Resin + Wood', 'Fabric upholstered', 'LED lighting', 'Carved 3D relief',
  'Hand-painted art', 'Mixed media',
]

const INPUT_CLS = 'w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] placeholder-[#8A8582]/60 focus:border-[#1F1F1F] focus:outline-none transition-colors duration-300'

interface FreeDesignModeProps {
  freeDescription: string
  onDescriptionChange: (v: string) => void
  freeAiModel: string
  onAiModelChange: (v: string) => void
  freeShowContact: boolean
  onShowContact: () => void
  freeContact: ContactInfo
  onContactChange: (contact: ContactInfo) => void
  freeContactValid: boolean
  submitting: boolean
  regError: string
  onSubmit: () => void
  isGenerating: boolean
  generatedImages: string[]
  generationError: string
  selectedImage: string | null
  onGenerate: () => void
  onSelectImage: (img: string | null) => void
  mode: 'steps' | 'free'
  onModeChange: (m: 'steps' | 'free') => void
}

export function FreeDesignMode({
  freeDescription,
  onDescriptionChange,
  freeContact,
  onContactChange,
  freeContactValid,
  submitting,
  regError,
  onSubmit,
  isGenerating,
  generatedImages,
  generationError,
  selectedImage,
  onGenerate,
  onSelectImage,
  mode,
  onModeChange,
}: FreeDesignModeProps) {
  const { t } = useTranslation()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  const insertSuggestion = (tag: string) => {
    const trimmed = freeDescription.trim()
    onDescriptionChange(trimmed ? `${trimmed}, ${tag.toLowerCase()}` : tag)
    textareaRef.current?.focus()
  }

  const hasResults = generatedImages.length > 0
  const needsImageSelection = hasResults && !selectedImage
  const canSubmit = freeContactValid && freeDescription.trim() !== '' && selectedImage && !submitting

  return (
    <>
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.2fr] min-h-[calc(100vh-140px)]">

        {/* ── LEFT — Dark Preview Panel ── */}
        <div className="hidden md:flex md:sticky md:top-[7.25rem] md:h-[calc(100vh-7.25rem)] flex-col bg-[#1F1F1F] text-white">
          <div className="flex-1 flex flex-col justify-center px-12 lg:px-16 overflow-y-auto">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-white/40 mb-4">
              {t('freeDesign.freeDesign')}
            </p>
            <h2 className="text-3xl lg:text-4xl font-serif font-light tracking-wide mb-6 leading-tight">
              {hasResults && !isGenerating ? t('monogram.yourDesigns') : t('freeDesign.imagineAnything')}
            </h2>
            <p className="font-serif text-lg text-white/60 leading-relaxed mb-10">
              {hasResults && !isGenerating
                ? t('monogram.pickDesign')
                : t('freeDesign.noRulesDesc')}
            </p>

            {/* Generated images */}
            {hasResults && !isGenerating ? (
              <div style={{ animation: 'v2-fadeSlideUp 0.4s ease both' }}>
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-white/40 mb-3">
                  {t('monogram.selectPreview', { count: generatedImages.length })}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {generatedImages.map((img, i) => (
                    <div key={i} className="relative group">
                      <button
                        onClick={() => onSelectImage(selectedImage === img ? null : img)}
                        className={`relative w-full overflow-hidden border-2 transition-all duration-300 ${
                          selectedImage === img
                            ? 'border-[#B5956B] shadow-lg'
                            : 'border-white/10 hover:border-white/30'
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
                      {/* Expand button */}
                      <button
                        onClick={() => setLightboxImg(img)}
                        className="absolute top-2 right-2 w-7 h-7 bg-black/50 hover:bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        title={t('monogram.viewFullSize')}
                      >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9m11.25-5.25v4.5m0-4.5h-4.5m4.5 0L15 9m-11.25 11.25v-4.5m0 4.5h4.5m-4.5 0L9 15m11.25 5.25v-4.5m0 4.5h-4.5m4.5 0L15 15" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : isGenerating ? (
              <div className="py-12 flex flex-col items-center gap-3" style={{ animation: 'v2-fadeIn 0.3s ease both' }}>
                <div className="w-10 h-10 border-2 border-white/20 border-t-[#B5956B] rounded-full animate-spin" />
                <p className="font-serif text-sm text-white/60">{t('monogram.generatingPreviews')}</p>
                <p className="font-sans text-[10px] tracking-[0.15em] uppercase text-white/30">{t('monogram.mayTake')}</p>
              </div>
            ) : (
              /* Empty state placeholder */
              <div className="flex flex-col items-center py-8">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
                  <svg className="w-9 h-9 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A1.5 1.5 0 0 0 21.75 19.5V4.5A1.5 1.5 0 0 0 20.25 3H3.75A1.5 1.5 0 0 0 2.25 4.5v15A1.5 1.5 0 0 0 3.75 21Z" />
                  </svg>
                </div>
                <p className="font-serif text-sm text-white/30 text-center">
                  {t('freeDesign.designsAppearHere')}
                </p>
              </div>
            )}
          </div>

          {/* Progress indicator dots */}
          <div className="px-12 lg:px-16 pb-10">
            <div className="flex items-center gap-2">
              <div className={`h-1.5 rounded-full transition-all duration-500 ${freeContactValid ? 'w-6 bg-white/40' : 'w-4 bg-white/15'}`} />
              <div className={`h-1.5 rounded-full transition-all duration-500 ${freeDescription.trim() ? 'w-6 bg-white/40' : 'w-4 bg-white/15'}`} />
              <div className={`h-1.5 rounded-full transition-all duration-500 ${hasResults ? 'w-6 bg-white/40' : 'w-4 bg-white/15'}`} />
              <div className={`h-1.5 rounded-full transition-all duration-500 ${selectedImage ? 'w-8 bg-white' : 'w-4 bg-white/15'}`} />
            </div>
          </div>
        </div>

        {/* ── RIGHT — Form Content ── */}
        <div className="flex flex-col min-h-[calc(100vh-140px)]">
          {/* Tab switcher */}
          <div className="px-6 md:px-10 lg:px-16 pt-6 md:pt-8 flex items-center justify-end gap-4">
            <div className="flex items-center gap-1.5 border-b border-[#E5E2DC]">
              <button
                onClick={() => onModeChange('steps')}
                className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-sans tracking-[0.15em] uppercase transition-all duration-300 border-b-2 -mb-px ${
                  mode === 'steps'
                    ? 'border-[#1F1F1F] text-[#1F1F1F]'
                    : 'border-transparent text-[#8A8582] hover:text-[#1F1F1F]'
                }`}
              >
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <span className="hidden sm:inline">{t('monogram.stepByStep')}</span>
                <span className="sm:hidden">{t('monogram.steps')}</span>
              </button>
              <button
                onClick={() => onModeChange('free')}
                className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-sans tracking-[0.15em] uppercase transition-all duration-300 border-b-2 -mb-px ${
                  mode === 'free'
                    ? 'border-[#1F1F1F] text-[#1F1F1F]'
                    : 'border-transparent text-[#8A8582] hover:text-[#1F1F1F]'
                }`}
              >
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                </svg>
                <span className="hidden sm:inline">{t('monogram.freeDesignModeName')}</span>
                <span className="sm:hidden">{t('monogram.free')}</span>
              </button>
            </div>
          </div>

          {/* Mobile header */}
          <div className="md:hidden px-6 pt-4 pb-2">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2">
              {t('freeDesign.freeDesign')}
            </p>
          </div>

          {/* Form */}
          <div className="flex-1 px-6 md:px-10 lg:px-16 py-6 md:py-8 overflow-y-auto">
            <div className="max-w-xl">

              {/* Section: Your Details */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xl font-serif font-light text-[#1F1F1F]">{t('freeDesign.yourDetails')}</h3>
                  {freeContactValid && (
                    <span className="text-[10px] font-sans tracking-[0.15em] uppercase text-green-600 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                      {t('freeDesign.complete')}
                    </span>
                  )}
                </div>
                <p className="font-serif text-sm text-[#8A8582] mb-6">{t('freeDesign.detailsLinkDesc')}</p>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.nameLabel')}</label>
                      <input
                        type="text"
                        value={freeContact.name}
                        onChange={(e) => onContactChange({ ...freeContact, name: e.target.value })}
                        placeholder={t('stepContent.namePlaceholder')}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.emailLabel')}</label>
                      <input
                        type="email"
                        value={freeContact.email}
                        onChange={(e) => onContactChange({ ...freeContact, email: e.target.value })}
                        placeholder={t('stepContent.emailPlaceholder')}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.phoneLabel')}</label>
                      <input
                        type="tel"
                        value={freeContact.phone}
                        onChange={(e) => onContactChange({ ...freeContact, phone: e.target.value })}
                        placeholder={t('stepContent.phonePlaceholder')}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1 block">{t('stepContent.countryLabel')}</label>
                      <input
                        type="text"
                        value={freeContact.country}
                        onChange={(e) => onContactChange({ ...freeContact, country: e.target.value })}
                        placeholder={t('stepContent.countryPlaceholder')}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: Describe Your Chest */}
              <div className="pt-8 border-t border-[#E5E2DC]">
                <h3 className="text-xl font-serif font-light text-[#1F1F1F] mb-1">{t('freeDesign.describeYourChest')}</h3>
                <p className="font-serif text-sm text-[#8A8582] mb-6">
                  {t('freeDesign.describeSubtitle')}
                </p>

                <textarea
                  ref={textareaRef}
                  value={freeDescription}
                  onChange={(e) => onDescriptionChange(e.target.value)}
                  placeholder={t('freeDesign.descPlaceholder')}
                  rows={4}
                  className="w-full border border-[#E5E2DC] bg-transparent p-5 font-serif text-[#1F1F1F] placeholder-[#8A8582]/60 focus:border-[#1F1F1F] focus:outline-none transition-colors duration-300 resize-none mb-4"
                />

                {/* Quick Ideas */}
                <div className="mb-6">
                  <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('freeDesign.quickIdeas')}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {MATERIAL_SUGGESTIONS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => insertSuggestion(tag)}
                        className="px-2.5 py-1 text-[10px] font-sans tracking-[0.05em] text-[#8A8582] border border-[#E5E2DC] hover:bg-[#1F1F1F] hover:text-white hover:border-[#1F1F1F] transition-all duration-300 rounded-full"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Preview Section */}
              <div className="pt-8 border-t border-[#E5E2DC]">
                <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">{t('freeDesign.aiPreview')}</p>
                <p className="font-serif text-sm text-[#8A8582] mb-5">
                  {t('freeDesign.aiPreviewDesc')}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
                  <button
                    disabled={!freeDescription.trim() || !freeContactValid || isGenerating}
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

                {!freeContactValid && !isGenerating && !hasResults && freeDescription.trim() && (
                  <p className="font-serif text-xs text-amber-600 mb-4">{t('stepContent.fillContactToGenerate')}</p>
                )}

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
                    <p className="font-serif text-sm text-[#8A8582]">{t('monogram.generatingPreviews')}</p>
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

              {/* Submit Section */}
              {hasResults && !isGenerating && (
                <div className="pt-8 mt-8 border-t border-[#E5E2DC]" style={{ animation: 'v2-fadeSlideUp 0.3s ease both' }}>
                  {regError && <p className="mb-4 font-serif text-sm text-red-600">{regError}</p>}

                  <div className="flex flex-col items-end gap-1.5">
                    <button
                      onClick={onSubmit}
                      disabled={!canSubmit}
                      className="shrink-0 bg-[#1F1F1F] text-white px-6 sm:px-8 py-2.5 sm:py-3 text-[11px] font-sans tracking-[0.3em] uppercase hover:bg-[#333] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          {t('freeDesign.submitting')}
                        </>
                      ) : t('freeDesign.submitDesignRequest')}
                    </button>
                    {needsImageSelection && (
                      <p className="font-serif text-xs text-amber-600">{t('stepContent.selectDesignWarning')}</p>
                    )}
                  </div>

                  <p className="mt-4 font-serif text-xs text-[#8A8582] text-right">
                    {t('freeDesign.contactWithin24h')}
                  </p>
                </div>
              )}

              {/* Note */}
              <div className="mt-8 border-l-2 border-[#E5E2DC] px-4 py-2">
                <p className="font-serif text-[11px] text-[#8A8582] italic leading-relaxed">
                  {t('freeDesign.customMaterialNote')}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── Fullscreen Lightbox ── */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxImg(null)}
          style={{ animation: 'v2-fadeIn 0.2s ease both' }}
        >
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {generatedImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  const idx = generatedImages.indexOf(lightboxImg)
                  const prev = idx > 0 ? idx - 1 : generatedImages.length - 1
                  setLightboxImg(generatedImages[prev])
                }}
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 backdrop-blur-sm text-white/70 hover:bg-white/20 hover:text-white transition-all z-10"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  const idx = generatedImages.indexOf(lightboxImg)
                  const next = idx < generatedImages.length - 1 ? idx + 1 : 0
                  setLightboxImg(generatedImages[next])
                }}
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 backdrop-blur-sm text-white/70 hover:bg-white/20 hover:text-white transition-all z-10"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </>
          )}

          <img
            src={lightboxImg}
            alt="Design fullscreen"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {generatedImages.map((img, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setLightboxImg(img) }}
                className={`w-2 h-2 rounded-full transition-all ${
                  lightboxImg === img ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
