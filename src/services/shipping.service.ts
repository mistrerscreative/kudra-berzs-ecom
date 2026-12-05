/**
 * DPD Shipping Service
 *
 * Currently uses a flat-rate calculation based on total weight.
 * When DPD API credentials are configured, this will call the DPD API
 * for real-time rate quotes and label generation.
 */

export interface ShippingRate {
  method: string
  label: string
  price: number // in same currency units as product prices
  estimatedDays: string
}

export interface ShippingRateRequest {
  totalWeightKg: number
  destinationCountry: string
  destinationPostalCode: string
}

const DPD_API_URL = import.meta.env.VITE_DPD_API_URL as string | undefined
const DPD_API_KEY = import.meta.env.VITE_DPD_API_KEY as string | undefined

/**
 * Get available shipping rates.
 * Falls back to flat-rate calculation when DPD API is not configured.
 */
export async function getShippingRates(req: ShippingRateRequest): Promise<ShippingRate[]> {
  if (DPD_API_URL && DPD_API_KEY) {
    return getDpdRates(req)
  }
  return getFlatRates(req)
}

function getFlatRates(req: ShippingRateRequest): ShippingRate[] {
  const isEU = [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
    'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
    'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  ].includes(req.destinationCountry.toUpperCase())

  const basePrice = isEU ? 15 : 35
  const weightSurcharge = Math.max(0, req.totalWeightKg - 5) * 2

  const standardPrice = basePrice + weightSurcharge
  const expressPrice = standardPrice * 1.5

  return [
    {
      method: 'dpd_standard',
      label: 'DPD Standard',
      price: Math.round(standardPrice * 100) / 100,
      estimatedDays: isEU ? '3-5 business days' : '5-10 business days',
    },
    {
      method: 'dpd_express',
      label: 'DPD Express',
      price: Math.round(expressPrice * 100) / 100,
      estimatedDays: isEU ? '1-2 business days' : '3-5 business days',
    },
  ]
}

async function getDpdRates(req: ShippingRateRequest): Promise<ShippingRate[]> {
  try {
    const res = await fetch(`${DPD_API_URL}/shipping/rates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DPD_API_KEY}`,
      },
      body: JSON.stringify({
        weight: req.totalWeightKg,
        destination_country: req.destinationCountry,
        destination_postal_code: req.destinationPostalCode,
      }),
    })
    if (!res.ok) throw new Error('DPD API error')
    const data = await res.json() as { rates: ShippingRate[] }
    return data.rates
  } catch {
    // Fallback to flat rates if API fails
    return getFlatRates(req)
  }
}

/**
 * Create DPD shipment (post-payment, called from admin or webhook)
 */
export async function createDpdShipment(params: {
  orderId: string
  recipientName: string
  street: string
  city: string
  postalCode: string
  country: string
  weightKg: number
  phone: string
  email: string
}): Promise<{ parcelId: string; labelUrl: string; trackingNumber: string } | null> {
  if (!DPD_API_URL || !DPD_API_KEY) {
    console.warn('DPD API not configured — skipping shipment creation')
    return null
  }

  const res = await fetch(`${DPD_API_URL}/shipping/shipments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DPD_API_KEY}`,
    },
    body: JSON.stringify({
      reference: params.orderId,
      recipient: {
        name: params.recipientName,
        street: params.street,
        city: params.city,
        postal_code: params.postalCode,
        country: params.country,
        phone: params.phone,
        email: params.email,
      },
      parcel: {
        weight: params.weightKg,
      },
    }),
  })

  if (!res.ok) throw new Error('Failed to create DPD shipment')
  return res.json() as Promise<{ parcelId: string; labelUrl: string; trackingNumber: string }>
}
