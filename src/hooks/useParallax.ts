import { useEffect, useRef } from 'react'

/** Applies a parallax translate on scroll. */
export function useParallax(speed = 0.3) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const el = ref.current
        if (!el) { ticking = false; return }
        const rect = el.getBoundingClientRect()
        const offset = rect.top * speed
        el.style.transform = `translate3d(0, ${offset}px, 0)`
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [speed])

  return ref
}
