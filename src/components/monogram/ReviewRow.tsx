interface ReviewRowProps {
  label: string
  value: string
  color?: string
}

export function ReviewRow({ label, value, color }: ReviewRowProps) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-[10px] font-sans tracking-[0.2em] uppercase text-[#8A8582]">{label}</span>
      <div className="flex items-center gap-2">
        {color && <span className="w-4 h-4 rounded-full border border-[#E5E2DC]" style={{ backgroundColor: color }} />}
        <span className="font-serif text-sm text-[#1F1F1F]">{value}</span>
      </div>
    </div>
  )
}
