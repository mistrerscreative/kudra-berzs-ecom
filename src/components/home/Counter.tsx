import { useEffect, useState } from 'react'
import { useReveal } from '../../hooks/useReveal'

interface CounterProps {
  target: number
  suffix?: string
  duration?: number
}

export function Counter({ target, suffix = '', duration = 2000 }: CounterProps) {
  const { ref, visible } = useReveal()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!visible) return
    let start = 0
    const step = (ts: number) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [visible, target, duration])

  return <span ref={ref}>{count}{suffix}</span>
}
