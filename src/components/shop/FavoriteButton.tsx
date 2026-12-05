import { useFavoritesStore } from '../../stores/useFavoritesStore'

interface FavoriteButtonProps {
  productId: string
  className?: string
}

export const FavoriteButton = ({ productId, className = '' }: FavoriteButtonProps) => {
  const toggle = useFavoritesStore((s) => s.toggle)
  const isFav = useFavoritesStore((s) => s.favoriteIds.includes(productId))

  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId) }}
      className={`transition-colors ${className}`}
      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg
        className={`w-5 h-5 ${isFav ? 'text-red-500 fill-red-500' : 'text-stone-400 hover:text-red-400'}`}
        fill={isFav ? 'currentColor' : 'none'}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
      </svg>
    </button>
  )
}
