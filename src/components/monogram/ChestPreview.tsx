import {
  BuilderSelections,
  WOOD_OPTIONS,
} from '../../types/Builder.types'

interface ChestPreviewProps {
  selections: BuilderSelections
}

export function ChestPreview({ selections }: ChestPreviewProps) {
  const woodColor = WOOD_OPTIONS.find((o) => o.value === selections.wood)?.preview ?? '#8A7B6B'
  const woodAlt = WOOD_OPTIONS.find((o) => o.value === selections.wood)?.previewAlt ?? woodColor

  // Exterior finish affects surface appearance
  const isLacquer = selections.exteriorFinish === 'lacquer'
  const baseColor = woodColor

  // Hardware color based on personalization type
  const hwColor = selections.personalization === 'metal-engraving' ? '#C0C0C0' : '#B5A642'

  return (
    <div className="flex items-center justify-center">
      <div className="relative w-56 h-40">
        <div
          className={`absolute inset-0 rounded-sm transition-all duration-700 shadow-lg ${isLacquer ? 'shadow-xl' : ''}`}
          style={{ backgroundColor: baseColor }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 224 160" preserveAspectRatio="none">
            <path d="M0 30 Q56 26 112 34 T224 28" stroke={woodAlt} strokeWidth="1.5" fill="none" />
            <path d="M0 60 Q70 54 130 64 T224 58" stroke={woodAlt} strokeWidth="1" fill="none" />
            <path d="M0 90 Q50 84 100 94 T224 88" stroke={woodAlt} strokeWidth="2" fill="none" />
            <path d="M0 120 Q80 114 140 124 T224 118" stroke={woodAlt} strokeWidth="1" fill="none" />
          </svg>

          {/* Full 3D carving — ornamental overlay */}
          {selections.processing === 'full-3d' && (
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <svg className="w-20 h-20" viewBox="0 0 64 64" fill="none" stroke="white" strokeWidth={1}>
                <ellipse cx="32" cy="32" rx="12" ry="16" />
                <path d="M32 16c-4 5-4 11 0 16 4-5 4-11 0-16Z" />
                <path d="M32 32c-4 5-4 11 0 16 4-5 4-11 0-16Z" />
              </svg>
            </div>
          )}

          {/* Partial 3D carving — panel border */}
          {selections.processing === 'partial-3d' && (
            <div className="absolute inset-4 border border-white/20 rounded-sm" />
          )}

          {/* Lacquer sheen overlay */}
          {isLacquer && (
            <div className="absolute inset-0 bg-white/10 rounded-sm" />
          )}

          {/* Decorative print pattern */}
          {selections.exteriorFinish === 'decorative-print' && (
            <>
              <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 transition-colors duration-500" style={{ borderColor: hwColor }} />
              <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 transition-colors duration-500" style={{ borderColor: hwColor }} />
              <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 transition-colors duration-500" style={{ borderColor: hwColor }} />
              <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 transition-colors duration-500" style={{ borderColor: hwColor }} />
            </>
          )}

          <div className="absolute top-[35%] left-0 right-0 h-px bg-black/15" />
          <div
            className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-3 rounded-sm shadow transition-colors duration-500"
            style={{ backgroundColor: hwColor }}
          />

          {/* Personalization indicator */}
          {selections.personalization && selections.personalization !== 'none' && (
            <div className="absolute bottom-3 right-3">
              <span className="text-[8px] font-sans tracking-[0.15em] uppercase text-white/30">
                {selections.personalization === 'metal-engraving' ? 'ME' : 'LE'}
              </span>
            </div>
          )}
        </div>

        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-48 h-3 bg-white/5 rounded-full blur-lg" />
      </div>
    </div>
  )
}
