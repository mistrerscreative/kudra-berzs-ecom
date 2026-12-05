import { useState, useEffect } from 'react'
import { createPrivateViewing, getBookedDates } from '../../services/privateViewings.service'

interface PrivateViewingModalProps {
  productSlug: string | null
  onClose: () => void
}

export function PrivateViewingModal({ productSlug, onClose }: PrivateViewingModalProps) {
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formGuests, setFormGuests] = useState(1)
  const [formDate, setFormDate] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookedDates, setBookedDates] = useState<string[]>([])

  useEffect(() => {
    getBookedDates().then(setBookedDates).catch(() => null)
  }, [])

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError('')
    setSubmitting(true)
    try {
      await createPrivateViewing({
        full_name: formName,
        email: formEmail,
        phone: formPhone || null,
        guest_count: formGuests,
        preferred_date: formDate,
        message: formMessage || null,
        product_slug: productSlug,
      })
      setSubmitted(true)
      setBookedDates((prev) => [...prev, formDate])
    } catch {
      setSubmitError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleClose() {
    setSubmitted(false)
    setSubmitError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-6">
      <div className="bg-[#F8F7F4] max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8 md:p-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-[11px] font-sans tracking-[0.3em] uppercase text-[#8A8582] mb-2">Private Viewing</p>
              <h3 className="text-2xl font-serif font-light tracking-wide text-[#1F1F1F]">Book Your Session</h3>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 flex items-center justify-center text-[#8A8582] hover:text-[#1F1F1F] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {submitted ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-green-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <h4 className="text-xl font-serif font-light text-[#1F1F1F] mb-3">Booking Request Received</h4>
              <p className="font-serif text-sm text-[#8A8582] leading-relaxed">
                Our team will confirm availability within 24 hours. The $500 fee is collected upon confirmation.
              </p>
              <button
                onClick={() => { onClose(); setSubmitted(false) }}
                className="mt-6 border border-[#E5E2DC] text-[#1F1F1F] px-8 py-3 font-sans text-[11px] tracking-[0.2em] uppercase hover:border-[#1F1F1F] transition-colors"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="p-4 bg-[#EDEAE5]/50 border border-[#E5E2DC] mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-serif text-sm text-[#1F1F1F]/70">Private Viewing Fee</span>
                  <span className="font-serif text-lg text-[#1F1F1F]">$500</span>
                </div>
                <p className="font-serif text-[12px] text-[#8A8582] mt-1">Fully credited toward your purchase</p>
              </div>

              {bookedDates.length > 0 && (
                <div className="p-4 bg-amber-50/80 border border-amber-200 mb-6">
                  <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-amber-700 mb-2">Booked Dates</p>
                  <div className="flex flex-wrap gap-2">
                    {[...new Set(bookedDates)].sort().map((d) => (
                      <span key={d} className="inline-block rounded bg-amber-100 border border-amber-200 px-2 py-1 text-[11px] font-sans text-amber-800">
                        {new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleBookingSubmit}>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Full Name</label>
                  <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Email</label>
                  <input type="email" required value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Phone</label>
                  <input type="tel" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Number of Guests (max 6)</label>
                  <input type="number" min={1} max={6} value={formGuests} onChange={(e) => setFormGuests(Number(e.target.value))} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Preferred Date</label>
                  <input type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors" />
                  {bookedDates.includes(formDate) && (
                    <p className="text-[11px] font-sans text-amber-700 mt-1">This date already has a booking. You may still request it.</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-2">Message (optional)</label>
                  <textarea rows={3} value={formMessage} onChange={(e) => setFormMessage(e.target.value)} className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors resize-none" />
                </div>
                {submitError && (
                  <p className="font-serif text-sm text-red-600 text-center">{submitError}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#1F1F1F] text-white py-5 font-sans text-[11px] tracking-[0.3em] uppercase hover:bg-[#333] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Request Booking'}
                </button>
                <p className="font-serif text-[11px] text-[#8A8582] text-center leading-relaxed">
                  Our team will confirm availability within 24 hours. The $500 fee is collected upon confirmation and credited toward any piece selected during the viewing.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
