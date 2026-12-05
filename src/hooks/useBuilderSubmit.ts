import { useState } from 'react'
import { signUp } from '../services/auth.service'
import { findOrCreateClient, updateClient } from '../services/clients.service'
import { createOrder, generateOrderNumber } from '../services/orders.service'
import { useAuthStore } from '../stores/useAuthStore'
import { useCustomerStore } from '../stores/useCustomerStore'
import { AI_MODELS, uploadDesignImage } from '../services/aiGeneration.service'
// Library save moved to happen immediately after generation (MonMonogramV2.tsx)
import type { BuilderSelections, ContactInfo } from '../types/Builder.types'
import type { AccountMode } from '../components/monogram/StepContent'

interface UseBuilderSubmitOptions {
  isCustomer: boolean
  user: { id: string } | null
  customerClient: { id: string; full_name: string | null; email: string | null; phone: string | null; country: string | null } | null
  accountMode: AccountMode
  regPassword: string
}

interface SubmitResult {
  submitting: boolean
  regError: string
  orderNumber: string
  showReview: boolean
  showSuccess: boolean
  setShowReview: (v: boolean) => void
  setRegError: (v: string) => void
  handleApproveAndSubmit: (selections: BuilderSelections, selectedImage?: string | null, allGeneratedImages?: string[], prompt?: string) => Promise<void>
  handleFreeSubmit: (freeContact: ContactInfo, freeDescription: string, freeAiModel: string, selectedImage?: string | null, allGeneratedImages?: string[], prompt?: string) => Promise<void>
  resetSubmitState: () => void
}

export function useBuilderSubmit({
  isCustomer,
  user,
  customerClient,
  accountMode,
  regPassword,
}: UseBuilderSubmitOptions): SubmitResult {
  const [submitting, setSubmitting] = useState(false)
  const [regError, setRegError] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [showReview, setShowReview] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const submitOrder = async (
    contact: ContactInfo,
    specialRequests: string,
    woodVal: string,
    processingVal: string,
    exteriorFinishVal: string,
    interiorVal: string,
    personalizationVal: string,
    packagingVal: string,
    selectedImageDataUri?: string | null,
    allGeneratedImages?: string[],
    collectionMeta?: { selections?: Record<string, string | null>; prompt?: string; freeDescription?: string },
  ) => {
    setRegError('')

    // Input validation
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim()) {
      setRegError('Please fill in all required contact fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
      setRegError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    try {
      let signUpResult: { user?: { id: string } | null } | null = null
      if (accountMode === 'register' && !isCustomer) {
        const result = await signUp(contact.email, regPassword, contact.name)
        signUpResult = result
      }

      let clientId: string

      if (isCustomer && customerClient) {
        await updateClient(customerClient.id, {
          full_name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          country: contact.country.trim(),
        })
        clientId = customerClient.id
      } else {
        const client = await findOrCreateClient({
          name: contact.name.trim(),
          email: contact.email.trim(),
          phone: contact.phone.trim(),
          country: contact.country.trim(),
        })
        clientId = client.id
      }

      const params = new URLSearchParams(window.location.search)

      // Parallelize order number generation + image upload for speed
      const [generatedNumber, designImageUrl] = await Promise.all([
        generateOrderNumber(),
        selectedImageDataUri
          ? uploadDesignImage(selectedImageDataUri, `order-${Date.now()}`).catch((err) => {
              console.warn('Design image upload failed:', err)
              return null
            })
          : Promise.resolve(null),
      ])

      await createOrder({
        order_number: generatedNumber,
        client_id: clientId,
        status: 'new',
        wood: woodVal,
        style: processingVal,
        color: exteriorFinishVal,
        hardware: interiorVal,
        decoration: personalizationVal,
        special_requests: [
          packagingVal !== 'standard' ? `[Packaging: ${packagingVal}]` : '',
          specialRequests,
        ].filter(Boolean).join('\n') || null,
        design_image_url: designImageUrl,
        quoted_price: null,
        delivery_price: null,
        vat_percent: 21,
        utm_source: params.get('utm_source'),
        utm_medium: params.get('utm_medium'),
        utm_campaign: params.get('utm_campaign'),
      })

      if (isCustomer && user) {
        useCustomerStore.getState().fetchCustomerData(user.id).catch(() => null)
      } else if (signUpResult?.user) {
        useAuthStore.getState().initialize().catch(() => null)
      }

      setOrderNumber(generatedNumber)
      setShowReview(false)
      setShowSuccess(true)
    } catch (err: unknown) {
      const e = err as { message?: string }
      const msg = e?.message || String(err)
      console.error('Order submission failed:', err)
      setRegError(msg || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApproveAndSubmit = async (selections: BuilderSelections, selectedImage?: string | null, allGeneratedImages?: string[], prompt?: string) => {
    const sr = [
      selections.customMaterialNote.trim() ? `[Custom Material: ${selections.customMaterialNote.trim()}]` : '',
      selections.carvingNote.trim() ? `[Carving: ${selections.carvingNote.trim()}]` : '',
      selections.printNote.trim() ? `[Print Design: ${selections.printNote.trim()}]` : '',
      selections.engravingNote.trim() ? `[Engraving: ${selections.engravingNote.trim()}]` : '',
      selections.packagingNote.trim() ? `[Packaging Notes: ${selections.packagingNote.trim()}]` : '',
      selections.specialRequests.trim(),
    ].filter(Boolean).join('\n')
    const sel: Record<string, string | null> = {
      wood: selections.wood, processing: selections.processing, exteriorFinish: selections.exteriorFinish,
      interior: selections.interior, personalization: selections.personalization, packaging: selections.packaging,
    }
    await submitOrder(selections.contact, sr, selections.wood!, selections.processing!, selections.exteriorFinish!, selections.interior!, selections.personalization!, selections.packaging!, selectedImage, allGeneratedImages, { selections: sel, prompt })
  }

  const handleFreeSubmit = async (freeContact: ContactInfo, freeDescription: string, freeAiModel: string, selectedImage?: string | null, allGeneratedImages?: string[], prompt?: string) => {
    await submitOrder(
      freeContact,
      `[Free Design | AI: ${AI_MODELS[freeAiModel as keyof typeof AI_MODELS]?.name ?? freeAiModel}]\n${freeDescription.trim()}`,
      'custom',
      'custom',
      'custom',
      'custom',
      'custom',
      'custom',
      selectedImage,
      allGeneratedImages,
      { prompt, freeDescription },
    )
  }

  const resetSubmitState = () => {
    setSubmitting(false)
    setRegError('')
    setOrderNumber('')
    setShowReview(false)
    setShowSuccess(false)
  }

  return {
    submitting,
    regError,
    orderNumber,
    showReview,
    showSuccess,
    setShowReview,
    setRegError,
    handleApproveAndSubmit,
    handleFreeSubmit,
    resetSubmitState,
  }
}
