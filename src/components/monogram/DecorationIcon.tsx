interface DecorationIconProps {
  icon: string
}

export function DecorationIcon({ icon }: DecorationIconProps) {
  const cls = 'h-12 w-12'
  switch (icon) {
    case 'minimal':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <rect x="12" y="16" width="40" height="32" rx="1" />
          <line x1="12" y1="24" x2="52" y2="24" />
        </svg>
      )
    case 'carved':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <rect x="12" y="16" width="40" height="32" rx="1" />
          <rect x="18" y="22" width="12" height="20" rx="1" strokeDasharray="3 2" />
          <rect x="34" y="22" width="12" height="20" rx="1" strokeDasharray="3 2" />
        </svg>
      )
    case 'metal':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <rect x="12" y="16" width="40" height="32" rx="1" />
          <path d="M12 16l5 5M52 16l-5 5M12 48l5-5M52 48l-5-5" strokeWidth={1.5} />
          <circle cx="15" cy="19" r="1.5" fill="currentColor" />
          <circle cx="49" cy="19" r="1.5" fill="currentColor" />
          <circle cx="15" cy="45" r="1.5" fill="currentColor" />
          <circle cx="49" cy="45" r="1.5" fill="currentColor" />
        </svg>
      )
    case 'ornamental':
      return (
        <svg className={cls} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <rect x="12" y="16" width="40" height="32" rx="1" />
          <ellipse cx="32" cy="32" rx="8" ry="10" />
          <path d="M32 22c-3 3-3 7 0 10 3-3 3-7 0-10Z" strokeWidth={0.8} />
          <path d="M32 32c-3 3-3 7 0 10 3-3 3-7 0-10Z" strokeWidth={0.8} />
        </svg>
      )
    default:
      return null
  }
}
