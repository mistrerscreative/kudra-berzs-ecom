import { type ReactNode } from 'react'

interface StepHeaderProps {
  title: string
  subtitle: string
  action?: ReactNode
}

export function StepHeader({ title, subtitle, action }: StepHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-2xl md:text-3xl font-serif font-light tracking-wide text-[#1F1F1F]">{title}</h3>
        {action}
      </div>
      <p className="font-serif text-[#8A8582] mt-2">{subtitle}</p>
    </div>
  )
}
