import { useState } from 'react'
import { useCustomerStore } from '../../stores/useCustomerStore'

const COUNTRIES = [
  'Latvia', 'Lithuania', 'Estonia', 'Poland', 'Germany', 'France',
  'United Kingdom', 'Netherlands', 'Belgium', 'Czech Republic',
  'Austria', 'Sweden', 'Denmark', 'Finland', 'Norway', 'Italy', 'Spain',
]

export function DeliveryTab() {
  const { client, updateDelivery } = useCustomerStore()
  const [street, setStreet] = useState(client?.street ?? '')
  const [city, setCity] = useState(client?.city ?? '')
  const [postalCode, setPostalCode] = useState(client?.postal_code ?? '')
  const [country, setCountry] = useState(client?.country ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const isIncomplete = !client || (!client.street && !client.city)

  async function handleSave(ev: React.FormEvent) {
    ev.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      await updateDelivery({ street, city, postal_code: postalCode, country })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save delivery address')
    } finally {
      setSaving(false)
    }
  }

  if (!client) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <svg className="h-6 w-6 text-[#8A8582]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
        </svg>
        <p className="text-sm font-serif text-[#1F1F1F]">Complete your profile first</p>
        <p className="text-[11px] text-[#8A8582]">Go to the Profile tab to get started</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 px-4 py-6">
      {isIncomplete && (
        <div className="border-l-2 border-[#1F1F1F] pl-4 py-2">
          <p className="text-[11px] font-sans tracking-[0.15em] uppercase text-[#1F1F1F]">Add your delivery address</p>
          <p className="mt-1 text-[11px] text-[#8A8582]">
            We'll use this for shipping your custom chest.
          </p>
        </div>
      )}

      {/* Form fields */}
      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            Street Address
          </label>
          <input
            type="text"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Street address"
            className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] placeholder:text-[#8A8582]/40 transition-colors duration-300 outline-none focus:border-[#1F1F1F]"
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] placeholder:text-[#8A8582]/40 transition-colors duration-300 outline-none focus:border-[#1F1F1F]"
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
              Postal Code
            </label>
            <input
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="00-000"
              className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] placeholder:text-[#8A8582]/40 transition-colors duration-300 outline-none focus:border-[#1F1F1F]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">
            Country
          </label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full border-b border-[#E5E2DC] bg-transparent py-3 font-serif text-sm text-[#1F1F1F] transition-colors duration-300 outline-none focus:border-[#1F1F1F] appearance-none cursor-pointer"
          >
            <option value="">Select country...</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-red-600">{error}</p>
      )}

      {saved && (
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-[#1F1F1F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          <p className="text-[11px] text-[#8A8582]">Address saved successfully</p>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-[#1F1F1F] py-4 text-[11px] font-sans tracking-[0.3em] uppercase text-white transition-colors duration-300 hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Address'}
      </button>
    </form>
  )
}
