import type { BuilderOption } from '../../types/Builder.types'

interface BuilderStepCardProps {
  option: BuilderOption
  isSelected: boolean
  onSelect: (value: string) => void
}

/** SVG icons for decoration options */
function DecorationIcon({ icon, className }: { icon: string; className?: string }) {
  const cls = className ?? 'h-14 w-14'
  switch (icon) {
    case 'minimal':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="12" y="16" width="40" height="32" rx="3" />
          <line x1="12" y1="24" x2="52" y2="24" />
        </svg>
      )
    case 'carved':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="12" y="16" width="40" height="32" rx="3" />
          <rect x="18" y="22" width="12" height="20" rx="2" strokeDasharray="3 2" />
          <rect x="34" y="22" width="12" height="20" rx="2" strokeDasharray="3 2" />
          <path d="M24 28c2 2 2 6 0 8M40 28c2 2 2 6 0 8" strokeWidth={1} />
        </svg>
      )
    case 'metal':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="12" y="16" width="40" height="32" rx="3" />
          <path d="M12 16l6 6M52 16l-6 6M12 48l6-6M52 48l-6-6" strokeWidth={2} />
          <circle cx="15" cy="19" r="1.5" fill="currentColor" />
          <circle cx="49" cy="19" r="1.5" fill="currentColor" />
          <circle cx="15" cy="45" r="1.5" fill="currentColor" />
          <circle cx="49" cy="45" r="1.5" fill="currentColor" />
        </svg>
      )
    case 'ornamental':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect x="12" y="16" width="40" height="32" rx="3" />
          <ellipse cx="32" cy="32" rx="8" ry="10" />
          <path d="M32 22c-3 3-3 7 0 10 3-3 3-7 0-10Z" strokeWidth={1} />
          <path d="M32 32c-3 3-3 7 0 10 3-3 3-7 0-10Z" strokeWidth={1} />
          <circle cx="20" cy="24" r="2" strokeWidth={1} />
          <circle cx="44" cy="24" r="2" strokeWidth={1} />
          <circle cx="20" cy="40" r="2" strokeWidth={1} />
          <circle cx="44" cy="40" r="2" strokeWidth={1} />
        </svg>
      )
    default:
      return null
  }
}

/** Wood grain texture visual */
function WoodTexture({ color, altColor }: { color: string; altColor?: string }) {
  const alt = altColor ?? color
  return (
    <div className="relative mb-4 h-20 w-20 overflow-hidden rounded-xl shadow-inner">
      <div
        className="absolute inset-0"
        style={{ backgroundColor: color }}
      />
      {/* Grain lines */}
      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 80 80" preserveAspectRatio="none">
        <path d="M0 15 Q20 12 40 18 T80 14" stroke={alt} strokeWidth="1.5" fill="none" />
        <path d="M0 28 Q25 24 45 30 T80 26" stroke={alt} strokeWidth="1" fill="none" />
        <path d="M0 40 Q15 37 35 42 T80 38" stroke={alt} strokeWidth="2" fill="none" />
        <path d="M0 52 Q30 48 50 54 T80 50" stroke={alt} strokeWidth="1" fill="none" />
        <path d="M0 64 Q20 60 40 66 T80 62" stroke={alt} strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  )
}

export const BuilderStepCard = ({ option, isSelected, onSelect }: BuilderStepCardProps) => {
  return (
    <button
      onClick={() => onSelect(option.value)}
      className={`group relative flex flex-col items-center rounded-2xl border-2 p-6 text-center transition-all ${
        isSelected
          ? 'border-amber-600 bg-amber-50 shadow-md'
          : 'border-stone-200 bg-white hover:border-stone-300 hover:shadow-sm'
      }`}
    >
      {/* Decoration icon */}
      {option.icon && (
        <div className={`mb-3 ${isSelected ? 'text-amber-700' : 'text-stone-400'}`}>
          <DecorationIcon icon={option.icon} />
        </div>
      )}

      {/* Wood texture or color swatch */}
      {option.preview && !option.icon && (
        option.previewAlt ? (
          <WoodTexture color={option.preview} altColor={option.previewAlt} />
        ) : (
          <div
            className="mb-4 h-20 w-20 rounded-xl shadow-inner"
            style={{ backgroundColor: option.preview }}
          />
        )
      )}

      <span className={`text-lg font-semibold ${isSelected ? 'text-amber-800' : 'text-stone-800'}`}>
        {option.label}
      </span>

      {option.description && (
        <span className="mt-1 text-sm text-stone-500">
          {option.description}
        </span>
      )}

      {isSelected && (
        <div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-white">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
      )}
    </button>
  )
}
