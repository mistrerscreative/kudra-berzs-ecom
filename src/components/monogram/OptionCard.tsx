import { BuilderOption } from '../../types/Builder.types'
import { WoodTexture } from './WoodTexture'
import { DecorationIcon } from './DecorationIcon'

interface OptionCardProps {
  option: BuilderOption
  isSelected: boolean
  onSelect: (v: string) => void
}

export function OptionCard({ option, isSelected, onSelect }: OptionCardProps) {
  const isCustom = option.value === 'custom'

  return (
    <button
      onClick={() => onSelect(option.value)}
      className={`group relative flex flex-col items-center p-6 text-center transition-all duration-300 border ${
        isCustom && isSelected
          ? 'border-dashed border-[#B5956B] bg-[#B5956B]/[0.04]'
          : isSelected
            ? 'border-[#1F1F1F] bg-[#1F1F1F]/[0.03]'
            : isCustom
              ? 'border-dashed border-[#E5E2DC] hover:border-[#B5956B]/60'
              : 'border-[#E5E2DC] hover:border-[#8A8582]'
      }`}
    >
      {option.preview && !option.icon && (
        option.previewAlt ? (
          <WoodTexture color={option.preview} altColor={option.previewAlt} />
        ) : (
          <div
            className="mb-4 w-16 h-16 rounded-full border border-[#E5E2DC] transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: option.preview }}
          />
        )
      )}

      {isCustom && (
        <div className={`mb-4 transition-colors duration-300 ${isSelected ? 'text-[#B5956B]' : 'text-[#B5956B]/60 group-hover:text-[#B5956B]'}`}>
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l1.09 3.36L16.5 6.5l-3.36 1.09L12 11l-1.14-3.41L7.5 6.5l3.36-1.14L12 2Zm6 8l.72 2.22L21 12.94l-2.28.72L18 16l-.72-2.34L15 12.94l2.28-.72L18 10ZM7 14l.54 1.66L9.2 16.2l-1.66.54L7 18.4l-.54-1.66L4.8 16.2l1.66-.54L7 14Z" />
          </svg>
        </div>
      )}

      {option.icon && !isCustom && (
        <div className={`mb-3 transition-colors duration-300 ${isSelected ? 'text-[#1F1F1F]' : 'text-[#8A8582]'}`}>
          <DecorationIcon icon={option.icon} />
        </div>
      )}

      <span className={`font-sans text-sm tracking-[0.1em] uppercase transition-colors duration-300 ${
        isCustom && isSelected ? 'text-[#B5956B]' : 'text-[#1F1F1F]'
      }`}>
        {option.label}
      </span>

      {option.description && (
        <span className="mt-1 font-serif text-xs text-[#8A8582]">{option.description}</span>
      )}

      {isSelected && (
        <div className={`absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center ${isCustom ? 'bg-[#B5956B]' : 'bg-[#1F1F1F]'}`}>
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
      )}
    </button>
  )
}
