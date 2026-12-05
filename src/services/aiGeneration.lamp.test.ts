import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('./supabaseClient', () => ({
  db: () => ({
    storage: {
      from: () => ({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: (path: string) => ({ data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/design-images/${path}` } }),
      }),
    },
  }),
}))

import { buildLampStudioPrompt, generateLampStudioAngle } from './aiGeneration.service'
import handler, { resolveGeminiApiKeys, buildLampServerPrompt } from '../../api/generate-lamp-photo.js'

describe('Sundun-ecom Nano Banana 2 Branch-to-Lamp Photo Pipeline', () => {
  const originalFetch = globalThis.fetch

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  it('builds faithful branch-to-lamp prompts with antique bulbs, LED strip, braided cords, and pure white studio background', () => {
    const prompt = buildLampStudioPrompt({
      imageBase64: 'data:image/jpeg;base64,AAAA',
      mimeType: 'image/jpeg',
      angle: 'hero',
      mount: 'ceiling',
      bulbStyle: 'st64-amber',
      bulbCount: 3,
      ledLengthCm: 80,
      cordLengthCm: 150,
      backgroundStyle: 'white',
      customNotes: 'Highlight amber bark fissure',
    })

    expect(prompt).toContain('Preserve the EXACT silhouette')
    expect(prompt).toContain('Attach exactly 3 hand-blown ST64 amber-tinted teardrop antique Edison filament bulbs')
    expect(prompt).toContain('80 cm warm 2700K CRI 98 optical-silicone recessed LED light strip')
    expect(prompt).toContain('150 cm drop length')
    expect(prompt).toContain('#FFFFFF')
    expect(prompt).toContain('Highlight amber bark fissure')
  })

  it('supports pure LED mode (zero bulbs) and transparent cutout studio background', () => {
    const prompt = buildLampStudioPrompt({
      imageBase64: 'AAAA',
      mimeType: 'image/jpeg',
      angle: 'detail',
      mount: 'wall',
      bulbStyle: 'none',
      bulbCount: 0,
      ledLengthCm: 100,
      cordLengthCm: 0,
      backgroundStyle: 'cutout',
    })

    expect(prompt).toContain('Do NOT add any hanging lightbulbs')
    expect(prompt).toContain('100 cm warm 2700K')
    expect(prompt).toContain('Keep wiring completely concealed')
    expect(prompt).toContain('instant background-free transparency cutout')
    expect(prompt).toContain('Intimate macro craftsmanship close-up')
  })

  it('calls /api/generate-lamp-photo server endpoint when no browser VITE_GEMINI_API_KEY is configured', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        angle: 'three-quarter',
        model: 'gemini-3.1-flash-image-preview',
        imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      }),
    })
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const out = await generateLampStudioAngle({
      imageBase64: 'data:image/jpeg;base64,RAWBRANCH',
      mimeType: 'image/jpeg',
      heroReferenceBase64: 'data:image/png;base64,HEROREF',
      heroReferenceMimeType: 'image/png',
      angle: 'three-quarter',
      mount: 'ceiling',
      bulbStyle: 'g95-smoked',
      bulbCount: 4,
      ledLengthCm: 120,
      cordLengthCm: 180,
      backgroundStyle: 'white',
    })

    expect(out).toBe('data:image/png;base64,iVBORw0KGgo=')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/generate-lamp-photo',
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('resolves unique Google Gemini API keys across GEMINI_API_KEY, GOOGLE_API_KEY, and VITE_GEMINI_API_KEY_*', () => {
    const keys = resolveGeminiApiKeys({
      GEMINI_API_KEY: 'key-primary',
      GOOGLE_API_KEY: 'key-primary',
      VITE_GEMINI_API_KEY_2: 'key-fallback',
    })
    expect(keys).toEqual(['key-primary', 'key-fallback'])
  })

  it('server handler validates input and falls back from gemini-3.1-flash-image-preview to gemini-2.5-flash-image', async () => {
    const prevKey = process.env.GEMINI_API_KEY
    process.env.GEMINI_API_KEY = 'test-google-api-key'

    const createRes = () => {
      const state: { status: number; body: unknown; headers: Record<string, string> } = {
        status: 200,
        body: null,
        headers: {},
      }
      return {
        state,
        setHeader(k: string, v: string) {
          state.headers[k] = v
        },
        status(code: number) {
          state.status = code
          return this
        },
        json(payload: unknown) {
          state.body = payload
          return this
        },
        end() {
          return this
        },
      }
    }

    try {
      // Missing branch image -> 400
      const resBad = createRes()
      await handler({ method: 'POST', body: {} }, resBad)
      expect(resBad.state.status).toBe(400)

      // Primary model fails (503), fallback model succeeds (200)
      const calls: string[] = []
      globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
        calls.push(url)
        if (url.includes('gemini-3.1-flash-image-preview')) {
          return { ok: false, status: 503, json: async () => ({ error: { message: 'Overloaded' } }) }
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [{ inlineData: { mimeType: 'image/png', data: 'RkFMTEJBQ0s=' } }],
                },
              },
            ],
          }),
        }
      }) as unknown as typeof fetch

      const resOk = createRes()
      await handler(
        {
          method: 'POST',
          body: {
            imageBase64: 'data:image/jpeg;base64,RAWBRANCH',
            heroReferenceBase64: 'data:image/png;base64,HERO',
            angle: 'detail',
            mount: 'ceiling',
            bulbStyle: 't45-tubular',
            bulbCount: 3,
            ledLengthCm: 60,
            cordLengthCm: 140,
            backgroundStyle: 'cutout',
          },
        },
        resOk
      )

      expect(resOk.state.status).toBe(200)
      expect(resOk.state.body).toEqual({
        ok: true,
        angle: 'detail',
        model: 'gemini-2.5-flash-image',
        mimeType: 'image/png',
        imageDataUrl: 'data:image/png;base64,RkFMTEJBQ0s=',
      })
      expect(calls[0]).toContain('gemini-3.1-flash-image-preview')
      expect(calls[1]).toContain('gemini-2.5-flash-image')
      expect(buildLampServerPrompt({ angle: 'profile' })).toContain('side/underside profile view')
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY
      else process.env.GEMINI_API_KEY = prevKey
    }
  })
})
