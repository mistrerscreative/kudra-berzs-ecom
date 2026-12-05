import { useReveal } from '../../hooks/useReveal'

export function AnimatedLine({ className = '' }: { className?: string }) {
  const { ref, visible } = useReveal()
  return (
    <div
      ref={ref}
      className={`h-px bg-[#E5E2DC] ${className}`}
      style={{
        width: visible ? '48px' : '0px',
        transition: 'width 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.3s',
      }}
    />
  )
}
