import { useRef, useState } from 'react'
import {
  generateLampStudioAngle,
  uploadGeneratedLampImage,
} from '../../services/aiGeneration.service'
import type {
  GeneratedLampAngle,
  LampBackgroundStyle,
  LampBulbStyle,
  LampMountType,
  LampStudioAngle,
} from '../../types/AiGeneration.types'

interface LampPhotoStudioModalProps {
  isOpen: boolean
  productName: string
  productSlug: string
  onClose: () => void
  onApplyUrls: (urls: string[]) => Promise<void> | void
}

const BULB_OPTIONS: { value: LampBulbStyle; label: string; sub: string }[] = [
  { value: 'st64-amber', label: 'ST64 Amber Edison', sub: 'Teardrop spiral · 2200K' },
  { value: 'g95-smoked', label: 'G95 Smoked Globe', sub: 'Oversized vintage glass' },
  { value: 't45-tubular', label: 'T45 Brass Cage', sub: 'Tubular antique filament' },
  { value: 'g125-spiral', label: 'G125 Spiral Globe', sub: 'Sculptural amber globe' },
  { value: 'none', label: 'Pure LED Only', sub: 'No hanging bulbs' },
]

const ANGLE_META: { value: LampStudioAngle; label: string; desc: string }[] = [
  { value: 'hero', label: 'Studio Front (Hero)', desc: 'Polished, bg removed' },
  { value: 'three-quarter', label: '45° Three-Quarter', desc: 'Depth & bulb glow' },
  { value: 'detail', label: 'Craftsmanship Macro', desc: 'Brass, cord & grain' },
  { value: 'profile', label: 'Side / Spec Profile', desc: 'Full silhouette view' },
]

const LED_PRESETS = [0, 40, 80, 120, 160, 200]
const CORD_PRESETS = [0, 60, 100, 150, 220]

function resizeImageFile(file: File, maxSide = 1600): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height)
          width = Math.round(width * scale)
          height = Math.round(height * scale)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context unavailable'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.88), mimeType: 'image/jpeg' })
      }
      img.onerror = () => reject(new Error('Failed to load selected image'))
      img.src = String(reader.result || '')
    }
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}

function convertWhiteToTransparent(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0)
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const d = imgData.data
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i]
        const g = d[i + 1]
        const b = d[i + 2]
        const minC = Math.min(r, g, b)
        const maxC = Math.max(r, g, b)
        const sat = maxC - minC
        if (minC > 240 && sat < 18) {
          d[i + 3] = 0
        } else if (minC > 224 && sat < 22) {
          const factor = Math.max(0, Math.min(1, (240 - minC) / 16))
          d[i + 3] = Math.round(d[i + 3] * factor)
        }
      }
      ctx.putImageData(imgData, 0, 0)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

export const LampPhotoStudioModal = ({
  isOpen,
  productName,
  productSlug,
  onClose,
  onApplyUrls,
}: LampPhotoStudioModalProps) => {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const libraryInputRef = useRef<HTMLInputElement>(null)

  const [rawBranchUrl, setRawBranchUrl] = useState('')
  const [rawBranchMime, setRawBranchMime] = useState('image/jpeg')
  const [mount, setMount] = useState<LampMountType>('ceiling')
  const [bulbStyle, setBulbStyle] = useState<LampBulbStyle>('st64-amber')
  const [bulbCount, setBulbCount] = useState<number>(3)
  const [ledLengthCm, setLedLengthCm] = useState<number>(80)
  const [cordLengthCm, setCordLengthCm] = useState<number>(150)
  const [backgroundStyle, setBackgroundStyle] = useState<LampBackgroundStyle>('white')
  const [selectedAngles, setSelectedAngles] = useState<LampStudioAngle[]>([
    'hero',
    'three-quarter',
    'detail',
  ])
  const [customNotes, setCustomNotes] = useState('')
  const [results, setResults] = useState<GeneratedLampAngle[]>([])
  const [primaryAngle, setPrimaryAngle] = useState<LampStudioAngle>('hero')
  const [generating, setGenerating] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen) return null

  async function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return
    setErrorMsg('')
    try {
      const resized = await resizeImageFile(file)
      setRawBranchUrl(resized.dataUrl)
      setRawBranchMime(resized.mimeType)
      setStatusMsg(`Loaded ${file.name} — ready for Nano Banana 2 studio pipeline.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load photo')
    }
  }

  function toggleAngle(angle: LampStudioAngle) {
    if (angle === 'hero') return
    setSelectedAngles((prev) =>
      prev.includes(angle) ? prev.filter((a) => a !== angle) : [...prev, angle]
    )
  }

  async function runGeneration(anglesToRun?: LampStudioAngle[]) {
    if (!rawBranchUrl) {
      setErrorMsg('Take a photo of the wood branch or choose one from your library first.')
      return
    }
    const queue = anglesToRun ?? selectedAngles
    if (queue.length === 0) return

    setGenerating(true)
    setErrorMsg('')
    let currentList = [...results]
    let heroRef = currentList.find((r) => r.angle === 'hero')?.dataUrl

    try {
      for (let i = 0; i < queue.length; i++) {
        const angle = queue[i]
        const label = ANGLE_META.find((m) => m.value === angle)?.label ?? angle
        setStatusMsg(`Generating ${label} (${i + 1}/${queue.length}) via Gemini Nano Banana 2…`)
        let generatedUrl = await generateLampStudioAngle({
          imageBase64: rawBranchUrl,
          mimeType: rawBranchMime,
          heroReferenceBase64: angle === 'hero' ? undefined : heroRef,
          angle,
          mount,
          bulbStyle,
          bulbCount,
          ledLengthCm,
          cordLengthCm,
          backgroundStyle,
          customNotes,
          modelKey: 'nano-banana-2',
        })
        if (backgroundStyle === 'cutout') {
          generatedUrl = await convertWhiteToTransparent(generatedUrl)
        }
        if (angle === 'hero') heroRef = generatedUrl

        const entry: GeneratedLampAngle = { angle, label, dataUrl: generatedUrl }
        const idx = currentList.findIndex((r) => r.angle === angle)
        if (idx >= 0) currentList[idx] = entry
        else currentList.push(entry)
        setResults([...currentList])
      }
      setStatusMsg(
        `Generated ${queue.length} studio ${queue.length === 1 ? 'angle' : 'angles'}. Review and click "Upload & Apply to Item".`
      )
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image generation failed')
    } finally {
      setGenerating(false)
    }
  }

  async function handleCutout(angle: LampStudioAngle) {
    const target = results.find((r) => r.angle === angle)
    if (!target) return
    const cutoutUrl = await convertWhiteToTransparent(target.dataUrl)
    setResults((prev) => prev.map((r) => (r.angle === angle ? { ...r, dataUrl: cutoutUrl } : r)))
    setStatusMsg(`Converted ${target.label} to transparent PNG cutout.`)
  }

  async function handleUploadAndApply() {
    if (results.length === 0) return
    setUploading(true)
    setErrorMsg('')
    try {
      const ordered = [...results].sort((a, b) =>
        a.angle === primaryAngle ? -1 : b.angle === primaryAngle ? 1 : 0
      )
      const uploadedUrls: string[] = []
      for (let i = 0; i < ordered.length; i++) {
        const item = ordered[i]
        setStatusMsg(`Uploading ${item.label} (${i + 1}/${ordered.length}) to Supabase Storage…`)
        const url = await uploadGeneratedLampImage(
          item.dataUrl,
          productSlug || productName || 'lamp',
          item.angle
        )
        uploadedUrls.push(url)
      }
      await onApplyUrls(uploadedUrls)
      onClose()
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload studio photos')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-xs p-0 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !generating && !uploading) onClose()
      }}
    >
      <div className="w-full max-w-5xl rounded-none sm:rounded-2xl bg-stone-50 shadow-2xl border border-stone-200 overflow-hidden my-0 sm:my-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-white border-b border-stone-200 px-5 py-4 sticky top-0 z-10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
              Nano Banana 2 · AI Product Photo Studio
            </p>
            <h2 className="text-lg font-semibold text-stone-900">
              {productName ? `Studio Photos — ${productName}` : 'New Branch-to-Lamp Studio Photos'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={generating || uploading}
            className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100 disabled:opacity-50"
          >
            Close ✕
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* LEFT: Photo + Hardware Controls */}
          <div className="space-y-4">
            {/* 1. Raw Branch Upload / Camera */}
            <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                  1. Wood Branch Photo
                </span>
                <div className="flex gap-1">
                  {(['ceiling', 'wall', 'table'] as LampMountType[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMount(m)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize border transition-colors ${
                        mount === m
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 p-4 text-center space-y-3">
                {rawBranchUrl ? (
                  <img
                    src={rawBranchUrl}
                    alt="Uploaded wood branch"
                    className="mx-auto max-h-48 rounded-lg object-contain bg-white border border-stone-200"
                  />
                ) : (
                  <p className="text-xs text-stone-500">
                    Take a photo of the raw wood branch or pick from your library. Background is removed and wood grain polished automatically.
                  </p>
                )}
                <div className="flex gap-2 justify-center flex-wrap">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="rounded-lg bg-stone-900 text-white px-4 py-2 text-xs font-semibold hover:bg-stone-800"
                  >
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => libraryInputRef.current?.click()}
                    className="rounded-lg bg-white border border-stone-300 text-stone-800 px-4 py-2 text-xs font-semibold hover:bg-stone-100"
                  >
                    Choose from Library
                  </button>
                </div>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <input
                  ref={libraryInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </div>
            </div>

            {/* 2. Antique Lightbulbs */}
            <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                2. Antique Lightbulbs
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BULB_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setBulbStyle(opt.value)
                      if (opt.value === 'none') setBulbCount(0)
                      else if (bulbCount === 0) setBulbCount(3)
                    }}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      bulbStyle === opt.value
                        ? 'border-amber-600 bg-amber-50'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-stone-900">{opt.label}</div>
                    <div className="text-[11px] text-stone-500">{opt.sub}</div>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-stone-500 font-medium">Bulbs:</span>
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setBulbCount(n)
                      if (n === 0) setBulbStyle('none')
                      else if (bulbStyle === 'none') setBulbStyle('st64-amber')
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-mono border ${
                      bulbCount === n
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. LED Strip Length & Cord Length */}
            <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                3. LED Strip Length &amp; Suspension Cord Length
              </span>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-stone-600">
                  <span>Recessed 2700K LED Strip</span>
                  <span className="font-mono text-stone-900">{ledLengthCm > 0 ? `${ledLengthCm} cm` : 'None'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LED_PRESETS.map((cm) => (
                    <button
                      key={cm}
                      type="button"
                      onClick={() => setLedLengthCm(cm)}
                      className={`px-2.5 py-1 rounded-full text-xs font-mono border ${
                        ledLengthCm === cm
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-600 border-stone-200'
                      }`}
                    >
                      {cm === 0 ? 'None' : `${cm} cm`}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={240}
                  step={10}
                  value={ledLengthCm}
                  onChange={(e) => setLedLengthCm(Number(e.target.value))}
                  className="w-full accent-amber-700"
                />
              </div>

              <div className="space-y-2 border-t border-stone-100 pt-3">
                <div className="flex justify-between text-xs font-medium text-stone-600">
                  <span>Braided Suspension Cord</span>
                  <span className="font-mono text-stone-900">{cordLengthCm > 0 ? `${cordLengthCm} cm` : 'None'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CORD_PRESETS.map((cm) => (
                    <button
                      key={cm}
                      type="button"
                      onClick={() => setCordLengthCm(cm)}
                      className={`px-2.5 py-1 rounded-full text-xs font-mono border ${
                        cordLengthCm === cm
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-600 border-stone-200'
                      }`}
                    >
                      {cm === 0 ? 'None' : `${cm} cm`}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={260}
                  step={10}
                  value={cordLengthCm}
                  onChange={(e) => setCordLengthCm(Number(e.target.value))}
                  className="w-full accent-amber-700"
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Angles, Generate, Results */}
          <div className="space-y-4">
            <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                4. Background &amp; Angles
              </span>

              <div className="flex gap-2 flex-wrap">
                {([
                  { value: 'white', label: 'Pure White Studio (#FFFFFF)' },
                  { value: 'cutout', label: 'Transparent PNG Cutout' },
                ] as { value: LampBackgroundStyle; label: string }[]).map((bg) => (
                  <button
                    key={bg.value}
                    type="button"
                    onClick={() => setBackgroundStyle(bg.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      backgroundStyle === bg.value
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-600 border-stone-200'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {ANGLE_META.map((a) => {
                  const checked = selectedAngles.includes(a.value)
                  return (
                    <label
                      key={a.value}
                      className={`flex items-start gap-2 rounded-lg border p-2.5 cursor-pointer text-xs ${
                        checked ? 'border-amber-500 bg-amber-50/50' : 'border-stone-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={a.value === 'hero'}
                        onChange={() => toggleAngle(a.value)}
                        className="mt-0.5 accent-amber-700"
                      />
                      <span>
                        <strong className="block text-stone-900">{a.label}</strong>
                        <span className="text-[11px] text-stone-500">{a.desc}</span>
                      </span>
                    </label>
                  )
                })}
              </div>

              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Optional finish notes (e.g. dark bog-oak oil sheen, staggered drop)"
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs focus:border-amber-500 outline-none"
              />

              <button
                type="button"
                disabled={generating || uploading || !rawBranchUrl}
                onClick={() => runGeneration()}
                className="w-full rounded-lg bg-amber-700 text-white py-2.5 text-sm font-semibold hover:bg-amber-800 disabled:opacity-50 transition-colors"
              >
                {generating ? 'Generating Studio Angles…' : 'Generate Studio Photos (Nano Banana 2)'}
              </button>

              {statusMsg && !errorMsg && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                  {statusMsg}
                </div>
              )}
              {errorMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Generated Gallery */}
            <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
                  Generated Studio Gallery
                </span>
                <span className="text-[11px] text-stone-400">★ = primary product image</span>
              </div>

              {results.length === 0 ? (
                <div className="rounded-lg border border-dashed border-stone-200 py-10 px-4 text-center text-xs text-stone-400">
                  Your polished white-background / transparent studio angles will appear here.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {results.map((item) => {
                    const isPrimary = item.angle === primaryAngle
                    return (
                      <div
                        key={item.angle}
                        className={`rounded-lg border overflow-hidden ${
                          isPrimary ? 'border-amber-500 ring-2 ring-amber-200' : 'border-stone-200'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-stone-100 flex items-center justify-center p-1">
                          <img
                            src={item.dataUrl}
                            alt={item.label}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className="p-2 bg-white border-t border-stone-100 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span>{item.label}</span>
                            {isPrimary && <span className="text-amber-700">★ Main</span>}
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setPrimaryAngle(item.angle)}
                              className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] hover:border-stone-500"
                            >
                              ★ Main
                            </button>
                            <button
                              type="button"
                              disabled={generating}
                              onClick={() => runGeneration([item.angle])}
                              className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] hover:border-stone-500 disabled:opacity-50"
                            >
                              ↻ Regen
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCutout(item.angle)}
                              className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] hover:border-stone-500"
                            >
                              Cutout PNG
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 bg-white border-t border-stone-200 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            disabled={generating || uploading}
            className="rounded-lg border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={results.length === 0 || generating || uploading}
            onClick={handleUploadAndApply}
            className="rounded-lg bg-stone-900 text-white px-5 py-2 text-xs font-semibold hover:bg-stone-800 disabled:opacity-50"
          >
            {uploading ? 'Uploading to Supabase…' : `Upload & Apply ${results.length || ''} Photos to Item`}
          </button>
        </div>
      </div>
    </div>
  )
}
