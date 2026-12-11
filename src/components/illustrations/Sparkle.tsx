/** Four-point sparkle star. */
export function Sparkle({ className, color = '#EFA7C4', filled = false }: { className?: string; color?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Small heart used for doodles + particles. */
export function HeartShape({ className, color = '#EFA7C4', filled = true }: { className?: string; color?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden="true">
      <path
        d="M12 20.5s-8.6-5.2-10.6-10.1C-0.1 6.2 2.6 1.5 7 1.5c2.4 0 4 1.3 5 3 1-1.7 2.6-3 5-3 4.4 0 7.1 4.7 5.6 8.9-2 4.9-10.6 10.1-10.6 10.1Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={filled ? 0 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Pink five-petal flower used on the card corner. */
export function Flower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <g fill="#F08DB4" stroke="#D96E9A" strokeWidth="1.2">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="20" cy="10.5" rx="7" ry="9" transform={`rotate(${a} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="5" fill="#FFE08A" stroke="#E7B95A" strokeWidth="1.2" />
      <circle cx="18.5" cy="18.5" r="1.4" fill="#fff" opacity="0.8" />
    </svg>
  )
}
