interface WoodTextureProps {
  color: string
  altColor?: string
}

export function WoodTexture({ color, altColor }: WoodTextureProps) {
  const alt = altColor ?? color
  return (
    <div className="relative mb-4 w-16 h-16 overflow-hidden rounded-full border border-[#E5E2DC]">
      <div className="absolute inset-0" style={{ backgroundColor: color }} />
      <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 64 64" preserveAspectRatio="none">
        <path d="M0 12 Q16 10 32 14 T64 11" stroke={alt} strokeWidth="1.5" fill="none" />
        <path d="M0 24 Q20 20 36 26 T64 22" stroke={alt} strokeWidth="1" fill="none" />
        <path d="M0 36 Q12 33 28 38 T64 34" stroke={alt} strokeWidth="2" fill="none" />
        <path d="M0 48 Q24 44 40 50 T64 46" stroke={alt} strokeWidth="1" fill="none" />
      </svg>
    </div>
  )
}
