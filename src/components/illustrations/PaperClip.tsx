/** Silver paperclip with a metallic gradient. */
export function PaperClip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="clip-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4F4F6" />
          <stop offset="45%" stopColor="#A7A9B2" />
          <stop offset="70%" stopColor="#E3E4EA" />
          <stop offset="100%" stopColor="#8B8D96" />
        </linearGradient>
      </defs>
      <path
        d="M20 22 L20 62 C20 70 10 70 10 62 L10 12 C10 2 26 2 26 12 L26 66 C26 80 4 80 4 66 L4 26"
        fill="none"
        stroke="#6F717A"
        strokeOpacity="0.35"
        strokeWidth="4.6"
        strokeLinecap="round"
        transform="translate(1 1.5)"
      />
      <path
        d="M20 22 L20 62 C20 70 10 70 10 62 L10 12 C10 2 26 2 26 12 L26 66 C26 80 4 80 4 66 L4 26"
        fill="none"
        stroke="url(#clip-metal)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  )
}
