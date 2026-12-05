import { useState } from 'react'

const faqs = [
  {
    question: 'How long does it take to build my chest?',
    answer: 'Most chests are handcrafted within 2–4 weeks depending on design complexity.',
  },
  {
    question: 'When will my order be delivered?',
    answer: 'Delivery usually takes 3–7 days after production depending on your location.',
  },
  {
    question: 'Can I customize the dimensions?',
    answer: 'Yes. If you need different measurements, simply mention them in the Special Requests field during the design process.',
  },
  {
    question: 'Do you offer returns?',
    answer: 'Because each chest is custom-made, returns are limited. However, if there is any craftsmanship issue, we will repair or replace the product.',
  },
  {
    question: 'Do you provide care instructions?',
    answer: 'Yes. Each chest comes with simple care guidelines to help maintain the wood and finish over time.',
  },
]

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section className="bg-white px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-12 text-center text-3xl font-bold text-stone-900 sm:text-4xl">
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-stone-200"
            >
              <button
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-stone-50"
              >
                <span className="pr-4 text-lg font-medium text-stone-900">
                  {faq.question}
                </span>
                <svg
                  className={`h-5 w-5 shrink-0 text-stone-400 transition-transform ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              <div
                className={`grid transition-all duration-300 ${
                  openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 leading-relaxed text-stone-600">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
