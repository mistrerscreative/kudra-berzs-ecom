import { useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BuilderStep,
  BuilderSelections,
  STEP_LABELS,
  WOOD_OPTIONS,
  PROCESSING_OPTIONS,
  EXTERIOR_FINISH_OPTIONS,
  INTERIOR_OPTIONS,
  PERSONALIZATION_OPTIONS,
  PACKAGING_OPTIONS,
  ContactInfo,
} from '../../types/Builder.types'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCustomerStore } from '../../stores/useCustomerStore'
import { useBuilderSubmit } from '../../hooks/useBuilderSubmit'
import { generateImages, buildFreePrompt, buildPromptFromSelections } from '../../services/aiGeneration.service'
import { saveGenerationToLibrary } from '../../services/designLibrary.service'
import type { AiModelKey } from '../../types/AiGeneration.types'

import { ChestPreview } from '../../components/monogram/ChestPreview'
import { StepContent, type AccountMode } from '../../components/monogram/StepContent'
import { FreeDesignMode } from '../../components/monogram/FreeDesignMode'
import { ReviewModal } from '../../components/monogram/ReviewModal'
import { SuccessScreen } from '../../components/monogram/SuccessScreen'

const TOTAL_STEPS: BuilderStep = 8
type DesignMode = 'steps' | 'free'

export const MonMonogramV2 = () => {
  const { t } = useTranslation()
  const isCustomer = useAuthStore((s) => s.isCustomer)
  const user = useAuthStore((s) => s.user)
  const customerClient = useCustomerStore((s) => s.client)

  const STEP_DESCRIPTIONS: Record<BuilderStep, string> = {
    1: t('monogram.stepDesc1'),
    2: t('monogram.stepDesc2'),
    3: t('monogram.stepDesc3'),
    4: t('monogram.stepDesc4'),
    5: t('monogram.stepDesc5'),
    6: t('monogram.stepDesc6'),
    7: t('monogram.stepDesc7'),
    8: t('monogram.stepDesc8'),
  }

  const [mode, setMode] = useState<DesignMode>('steps')
  const [step, setStep] = useState<BuilderStep>(1)
  const [selections, setSelections] = useState<BuilderSelections>({
    wood: null, processing: null, exteriorFinish: null, interior: null, personalization: null, packaging: null,
    style: null, color: null, hardware: null, decoration: null,
    carvingNote: '', printNote: '', engravingNote: '', packagingNote: '',
    specialRequests: '', customMaterialNote: '',
    contact: { name: '', phone: '', email: '', country: '' },
  })
  const [accountMode, setAccountMode] = useState<AccountMode>('guest')

  const [freeDescription, setFreeDescription] = useState('')
  const [freeAiModel] = useState('nano-banana-2')
  const [freeShowContact, setFreeShowContact] = useState(false)
  const [freeContact, setFreeContact] = useState<ContactInfo>({ name: '', email: '', phone: '', country: '' })

  const [regPassword, setRegPassword] = useState('')
  const [regConfirm, setRegConfirm] = useState('')

  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [generationError, setGenerationError] = useState('')
  const [stepAiModel] = useState<string>('nano-banana-2')
  const [lightboxImage, setLightboxImage] = useState<string | null>(null)
  const [pendingMode, setPendingMode] = useState<DesignMode | null>(null)

  const closeLightbox = useCallback(() => setLightboxImage(null), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeLightbox() }
    if (lightboxImage) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxImage, closeLightbox])

  const {
    submitting, regError, orderNumber, showReview, showSuccess,
    setShowReview, handleApproveAndSubmit, handleFreeSubmit, resetSubmitState,
  } = useBuilderSubmit({ isCustomer, user, customerClient, accountMode, regPassword })

  useEffect(() => {
    if (isCustomer && customerClient) {
      const data: ContactInfo = {
        name: customerClient.full_name || '',
        email: customerClient.email || '',
        phone: customerClient.phone || '',
        country: customerClient.country || '',
      }
      setSelections((prev) => ({ ...prev, contact: data }))
      setFreeContact(data)
    }
  }, [isCustomer, customerClient])

  const updateSelection = (key: keyof BuilderSelections, value: string) => {
    setSelections((prev) => ({ ...prev, [key]: value }))
  }

  const updateContact = (key: keyof BuilderSelections['contact'], value: string) => {
    setSelections((prev) => ({ ...prev, contact: { ...prev.contact, [key]: value } }))
  }

  const contactValid = selections.contact.name.trim() !== '' && selections.contact.email.trim() !== '' && selections.contact.phone.trim() !== ''
  const freeContactValid = freeContact.name.trim() !== '' && freeContact.email.trim() !== '' && freeContact.phone.trim() !== ''
  const passwordValid = regPassword.length >= 6 && regPassword === regConfirm

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return selections.wood !== null
      case 2: return selections.processing !== null && selections.carvingNote.trim() !== ''
      case 3: return selections.exteriorFinish !== null && (selections.exteriorFinish !== 'decorative-print' || selections.printNote.trim() !== '')
      case 4: return selections.interior !== null
      case 5: return selections.personalization !== null && (selections.personalization === 'none' || selections.engravingNote.trim() !== '')
      case 6: return selections.packaging !== null && (selections.packaging !== 'premium' || selections.packagingNote.trim() !== '')
      case 7: return contactValid
      case 8: return isCustomer ? contactValid : accountMode === 'guest' ? contactValid : contactValid && passwordValid
      default: return false
    }
  }

  const handleGenerate = async () => {
    if (!freeDescription.trim() || isGenerating) return
    setIsGenerating(true)
    setGenerationError('')
    setSelectedImage(null)
    try {
      const prompt = buildFreePrompt(freeDescription)
      const result = await generateImages(prompt, freeAiModel as AiModelKey)
      setGeneratedImages(result.images)
      if (freeContact.email.trim()) {
        await saveGenerationToLibrary(freeContact, result.images, { freeDescription, prompt })
      }
    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'Generation failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleStepGenerate = async () => {
    if (isGenerating) return
    setIsGenerating(true)
    setGenerationError('')
    setSelectedImage(null)
    try {
      const prompt = buildPromptFromSelections(selections)
      const result = await generateImages(prompt, stepAiModel as AiModelKey)
      setGeneratedImages(result.images)
      const sel: Record<string, string | null> = {
        wood: selections.wood, processing: selections.processing, exteriorFinish: selections.exteriorFinish,
        interior: selections.interior, personalization: selections.personalization, packaging: selections.packaging,
      }
      if (selections.contact.email.trim()) {
        await saveGenerationToLibrary(selections.contact, result.images, { selections: sel, prompt })
      }
    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'Generation failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const goNext = () => { if (step < TOTAL_STEPS) setStep((step + 1) as BuilderStep) }
  const goBack = () => { if (step > 1) setStep((step - 1) as BuilderStep) }

  const currentSelectionLabel = (): string | null => {
    const getLabel = (opts: { value: string; label: string }[], val: string | null) => opts.find((o) => o.value === val)?.label ?? null
    switch (step) {
      case 1: return getLabel(WOOD_OPTIONS, selections.wood)
      case 2: return getLabel(PROCESSING_OPTIONS, selections.processing)
      case 3: return getLabel(EXTERIOR_FINISH_OPTIONS, selections.exteriorFinish)
      case 4: return getLabel(INTERIOR_OPTIONS, selections.interior)
      case 5: return getLabel(PERSONALIZATION_OPTIONS, selections.personalization)
      case 6: return getLabel(PACKAGING_OPTIONS, selections.packaging)
      default: return null
    }
  }

  const resetForm = () => {
    resetSubmitState()
    setStep(1)
    setSelections({ wood: null, processing: null, exteriorFinish: null, interior: null, personalization: null, packaging: null, style: null, color: null, hardware: null, decoration: null, carvingNote: '', printNote: '', engravingNote: '', packagingNote: '', specialRequests: '', customMaterialNote: '', contact: { name: '', phone: '', email: '', country: '' } })
    setAccountMode('guest')
    setRegPassword('')
    setRegConfirm('')
    setFreeDescription('')
    setFreeShowContact(false)
    setGeneratedImages([])
    setSelectedImage(null)
    setGenerationError('')
  }

  const hasStepProgress = step > 1 || selections.wood !== null || generatedImages.length > 0
  const hasFreeProgress = freeDescription.trim() !== '' || generatedImages.length > 0

  const handleModeSwitch = (target: DesignMode) => {
    if (target === mode) return
    const hasProgress = mode === 'steps' ? hasStepProgress : hasFreeProgress
    if (hasProgress) {
      setPendingMode(target)
    } else {
      setMode(target)
    }
  }

  const confirmModeSwitch = () => {
    if (!pendingMode) return
    resetForm()
    setMode(pendingMode)
    setPendingMode(null)
  }

  return (
    <>
      <div className="min-h-screen pt-24 md:pt-[7.25rem] bg-[#F8F7F4]">

        {/* STEP-BY-STEP MODE */}
        {mode === 'steps' && (
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.2fr] min-h-[calc(100vh-140px)]">

            {/* LEFT — Sticky Preview Panel */}
            <div className="hidden md:flex md:sticky md:top-[7.25rem] md:h-[calc(100vh-7.25rem)] flex-col bg-[#1F1F1F] text-white">
              <div className="flex-1 flex flex-col justify-center px-12 lg:px-16 overflow-y-auto">
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-white/40 mb-4">
                  {t('monogram.stepOf', { step })}
                </p>
                <h2 className="text-3xl lg:text-4xl font-serif font-light tracking-wide mb-6 leading-tight">
                  {(step === 7 || step === 8) && generatedImages.length > 0 && !isGenerating ? t('monogram.yourDesigns') : STEP_LABELS[step]}
                </h2>
                <p className="font-serif text-lg text-white/60 leading-relaxed mb-10">
                  {(step === 7 || step === 8) && generatedImages.length > 0 && !isGenerating
                    ? t('monogram.pickDesign')
                    : STEP_DESCRIPTIONS[step]}
                </p>

                {(step === 7 || step === 8) && generatedImages.length > 0 && !isGenerating ? (
                  <div style={{ animation: 'v2-fadeSlideUp 0.4s ease both' }}>
                    <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-white/40 mb-3">
                      {t('monogram.selectPreview', { count: generatedImages.length })}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {generatedImages.map((img, i) => (
                        <div key={i} className="relative group">
                          <button
                            onClick={() => setSelectedImage(selectedImage === img ? null : img)}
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
                          <button
                            onClick={() => setLightboxImage(img)}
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
                ) : (step === 7 || step === 8) && isGenerating ? (
                  <div className="py-12 flex flex-col items-center gap-3" style={{ animation: 'v2-fadeIn 0.3s ease both' }}>
                    <div className="w-10 h-10 border-2 border-white/20 border-t-[#B5956B] rounded-full animate-spin" />
                    <p className="font-serif text-sm text-white/60">{t('monogram.generatingPreviews')}</p>
                    <p className="font-sans text-[10px] tracking-[0.15em] uppercase text-white/30">{t('monogram.mayTake')}</p>
                  </div>
                ) : (
                  <div className="relative">
                    <ChestPreview selections={selections} />
                  </div>
                )}

                {step <= 6 && currentSelectionLabel() && (
                  <div className="mt-8 inline-flex items-center gap-2 self-start">
                    <span className="w-2 h-2 rounded-full bg-white/60" />
                    <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-white/60">
                      {t('monogram.selected', { label: currentSelectionLabel() })}
                    </span>
                  </div>
                )}
              </div>

              <div className="px-12 lg:px-16 pb-10">
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5, 6, 7, 8] as BuilderStep[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStep(s)}
                      className="group flex items-center"
                    >
                      <div className={`h-1.5 rounded-full transition-all duration-500 ${
                        s === step ? 'w-8 bg-white' : s < step ? 'w-4 bg-white/40' : 'w-3 bg-white/15'
                      }`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT — Step Content */}
            <div className="flex flex-col min-h-[calc(100vh-140px)]">
              <div className="px-6 md:px-10 lg:px-16 pt-6 md:pt-8 flex items-center justify-between gap-4">
                <button
                  onClick={goBack}
                  disabled={step === 1}
                  className="text-[11px] font-sans tracking-[0.25em] uppercase text-[#8A8582] hover:text-[#1F1F1F] transition-colors duration-300 disabled:invisible"
                >
                  {t('monogram.back')}
                </button>
                <div className="flex items-center gap-1.5 border-b border-[#E5E2DC]">
                  <button
                    onClick={() => handleModeSwitch('steps')}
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
                    onClick={() => handleModeSwitch('free')}
                    className={`flex items-center gap-1.5 px-3 py-2 text-[10px] font-sans tracking-[0.15em] uppercase transition-all duration-300 border-b-2 -mb-px ${
                      mode === 'free'
                        ? 'border-[#1F1F1F] text-[#1F1F1F]'
                        : 'border-transparent text-[#8A8582] hover:text-[#1F1F1F]'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                    </svg>
                    <span className="hidden sm:inline">{t('monogram.freeDesignLabel')}</span>
                    <span className="sm:hidden">{t('monogram.free')}</span>
                  </button>
                </div>
              </div>

              <div className="md:hidden px-6 pt-4 pb-2">
                <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2">
                  {t('monogram.stepOf', { step })} &middot; {STEP_LABELS[step]}
                </p>
                <div className="flex gap-1">
                  {([1, 2, 3, 4, 5, 6, 7, 8] as BuilderStep[]).map((s) => (
                    <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      s <= step ? 'bg-[#1F1F1F]' : 'bg-[#E5E2DC]'
                    }`} />
                  ))}
                </div>
              </div>

              <div className="flex-1 px-6 md:px-10 lg:px-16 py-6 md:py-8 overflow-y-auto">
                <div className="max-w-xl">
                  <StepContent
                    step={step}
                    selections={selections}
                    onSelect={updateSelection}
                    onContactChange={updateContact}
                    accountMode={accountMode}
                    onAccountModeChange={setAccountMode}
                    regPassword={regPassword}
                    regConfirm={regConfirm}
                    onRegPasswordChange={setRegPassword}
                    onRegConfirmChange={setRegConfirm}
                    isLoggedIn={isCustomer}
                    onNext={goNext}
                    onSubmit={() => setShowReview(true)}
                    canProceed={canProceed()}
                    submitting={submitting}
                    isGenerating={isGenerating}
                    generatedImages={generatedImages}
                    generationError={generationError}
                    selectedImage={selectedImage}
                    onGenerate={handleStepGenerate}
                    onSelectImage={setSelectedImage}
                    aiModel={stepAiModel}
                    onAiModelChange={() => {}}
                  />

                  {regError && !showReview && (
                    <p className="mt-4 font-serif text-sm text-red-600">{regError}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FREE DESIGN MODE */}
        {mode === 'free' && (
          <FreeDesignMode
            freeDescription={freeDescription}
            onDescriptionChange={setFreeDescription}
            freeAiModel={freeAiModel}
            onAiModelChange={() => {}}
            freeShowContact={freeShowContact}
            onShowContact={() => setFreeShowContact(true)}
            freeContact={freeContact}
            onContactChange={setFreeContact}
            freeContactValid={freeContactValid}
            submitting={submitting}
            regError={regError}
            onSubmit={() => handleFreeSubmit(freeContact, freeDescription, freeAiModel, selectedImage, generatedImages)}
            isGenerating={isGenerating}
            generatedImages={generatedImages}
            generationError={generationError}
            selectedImage={selectedImage}
            onGenerate={handleGenerate}
            onSelectImage={setSelectedImage}
            mode={mode}
            onModeChange={handleModeSwitch}
          />
        )}
      </div>

      {/* REVIEW MODAL */}
      {showReview && (
        <ReviewModal
          selections={selections}
          submitting={submitting}
          regError={regError}
          onClose={() => setShowReview(false)}
          onApprove={() => handleApproveAndSubmit(selections, selectedImage, generatedImages)}
          selectedImage={selectedImage}
        />
      )}

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <SuccessScreen
          mode={mode}
          orderNumber={orderNumber}
          selections={selections}
          onDone={resetForm}
          designImage={selectedImage}
        />
      )}

      {/* MODE SWITCH CONFIRMATION */}
      {pendingMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm" style={{ animation: 'v2-fadeIn 0.2s ease both' }}>
          <div className="relative w-full max-w-md bg-white p-8 md:p-10 shadow-2xl">
            <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-3">{t('monogram.switchMode')}</p>
            <h3 className="text-xl font-serif font-light tracking-wide text-[#1F1F1F] mb-3">
              {pendingMode === 'free' ? t('monogram.switchToFree') : t('monogram.switchToSteps')}
            </h3>
            <p className="font-serif text-sm text-[#8A8582] mb-8 leading-relaxed">
              {t('monogram.switchWarning', { mode: pendingMode === 'free' ? t('monogram.freeDesignModeName') : t('monogram.stepByStepModeName') })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setPendingMode(null)}
                className="flex-1 border border-[#E5E2DC] py-3.5 text-[11px] font-sans tracking-[0.25em] uppercase text-[#1F1F1F] hover:border-[#1F1F1F] transition-colors duration-300"
              >
                {t('monogram.stayHere')}
              </button>
              <button
                onClick={confirmModeSwitch}
                className="flex-1 bg-[#1F1F1F] text-white py-3.5 text-[11px] font-sans tracking-[0.25em] uppercase hover:bg-[#333] transition-colors duration-300"
              >
                {t('monogram.switchModeBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 md:p-8"
          onClick={closeLightbox}
          style={{ animation: 'v2-fadeIn 0.2s ease both' }}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxImage}
            alt={t('monogram.fullSizePreview')}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
