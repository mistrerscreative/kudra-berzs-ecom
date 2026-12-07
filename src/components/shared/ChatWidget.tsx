import { useState } from 'react'

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  return (
    <>
      {/* Chat bubble */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-[9997] group flex items-center gap-3"
        >
          <span className="hidden md:block bg-white px-4 py-2 shadow-lg font-serif text-sm text-[#1F1F1F] opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
            Can I help you?
          </span>
          <div className="w-14 h-14 bg-[#1F1F1F] shadow-2xl flex items-center justify-center hover:bg-[#333] transition-colors duration-300 relative">
            {/* Bowler hat + face icon */}
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-white">
              {/* Hat brim */}
              <ellipse cx="14" cy="10" rx="11" ry="2" fill="currentColor" opacity="0.9" />
              {/* Hat dome */}
              <path d="M8 10C8 10 8.5 4 14 4C19.5 4 20 10 20 10" fill="currentColor" opacity="0.9" />
              {/* Face */}
              <circle cx="14" cy="17" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
              {/* Eyes */}
              <circle cx="12" cy="16" r="0.8" fill="currentColor" />
              <circle cx="16" cy="16" r="0.8" fill="currentColor" />
              {/* Smile */}
              <path d="M11.5 19C12 20 16 20 16.5 19" stroke="currentColor" strokeWidth="1" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-[9997] w-[340px] bg-[#F8F7F4] shadow-2xl border border-[#E5E2DC]">
          {/* Header */}
          <div className="bg-[#1F1F1F] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg width="20" height="20" viewBox="0 0 28 28" fill="none" className="text-white">
                <ellipse cx="14" cy="10" rx="11" ry="2" fill="currentColor" opacity="0.9" />
                <path d="M8 10C8 10 8.5 4 14 4C19.5 4 20 10 20 10" fill="currentColor" opacity="0.9" />
                <circle cx="14" cy="17" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <circle cx="12" cy="16" r="0.8" fill="currentColor" />
                <circle cx="16" cy="16" r="0.8" fill="currentColor" />
                <path d="M11.5 19C12 20 16 20 16.5 19" stroke="currentColor" strokeWidth="1" strokeLinecap="round" fill="none" />
              </svg>
              <div>
                <p className="text-[12px] font-sans tracking-[0.15em] uppercase">ORLUM Atelier Concierge</p>
                <p className="text-[10px] text-white/50">Typically replies within an hour</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-6 h-6 flex items-center justify-center text-white/50 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <div className="p-5">
            {!submitted ? (
              <>
                <div className="bg-white p-4 mb-4 border border-[#E5E2DC]">
                  <p className="font-serif text-sm text-[#1F1F1F]/70 leading-relaxed">
                    Welcome to ORLUM. How can we assist you today? Leave your message and we&apos;ll get back to you shortly.
                  </p>
                </div>
                <form
                  className="space-y-4"
                  onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}
                >
                  <div>
                    <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">Name</label>
                    <input
                      type="text"
                      required
                      className="w-full border-b border-[#E5E2DC] bg-transparent py-2 font-serif text-sm text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      className="w-full border-b border-[#E5E2DC] bg-transparent py-2 font-serif text-sm text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582] mb-1">Message</label>
                    <textarea
                      required
                      rows={3}
                      className="w-full border-b border-[#E5E2DC] bg-transparent py-2 font-serif text-sm text-[#1F1F1F] focus:border-[#1F1F1F] outline-none transition-colors resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#1F1F1F] text-white py-3 text-[11px] font-sans tracking-[0.2em] uppercase hover:bg-[#333] transition-colors duration-300"
                  >
                    Send Message
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-2 border-[#1F1F1F] flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>
                <p className="font-serif text-lg text-[#1F1F1F] mb-2">Thank you</p>
                <p className="font-serif text-sm text-[#8A8582]">We&apos;ll be in touch shortly.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
