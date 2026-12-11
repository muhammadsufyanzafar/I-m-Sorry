interface Props {
  className?: string
  color?: string
  /** "line" = doodle outline only; "filled" = soft pastel fill. */
  variant?: 'line' | 'filled'
}

export function Bow({ className, color = '#EFA7C4', variant = 'line' }: Props) {
  const fill = variant === 'filled' ? color : 'none'
  const fillOpacity = variant === 'filled' ? 0.55 : 0
  return (
    <svg viewBox="0 0 100 72" className={className} aria-hidden="true">
      <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill={fill} fillOpacity={fillOpacity}>
        <path d="M45 30 C30 8 5 12 7 31 C9 48 31 46 45 38 Z" />
        <path d="M55 30 C70 8 95 12 93 31 C91 48 69 46 55 38 Z" />
        <path d="M46 40 L36 67 L44 62 L48 69 L50 42" />
        <path d="M54 40 L64 67 L56 62 L52 69 L50 42" />
        <rect x="43" y="26" width="14" height="15" rx="5" />
      </g>
      <path d="M38 30 C30 22 18 22 15 30 M62 30 C70 22 82 22 85 30" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}
