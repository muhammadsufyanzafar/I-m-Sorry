/** Soft pink lily, drawn for the letter corner. */
export function Lily({ className }: { className?: string }) {
  const petals = [-90, -30, 30, 90, 150, 210]
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lily-petal" cx="50%" cy="85%" r="90%">
          <stop offset="0%" stopColor="#B9487A" />
          <stop offset="35%" stopColor="#E68CB4" />
          <stop offset="100%" stopColor="#FBD7E6" />
        </radialGradient>
      </defs>
      {/* leaves */}
      <path d="M60 70 C40 80 24 98 14 116 C34 108 50 96 60 70 Z" fill="#B7D3A8" stroke="#86A97A" strokeWidth="1.2" />
      <path d="M62 72 C78 88 96 96 116 100 C102 84 82 74 62 72 Z" fill="#C5DDB6" stroke="#86A97A" strokeWidth="1.2" />
      <g transform="translate(60 60)">
        {petals.map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <path
              d={i % 2 ? 'M0 0 C8 -10 10 -30 0 -48 C-10 -30 -8 -10 0 0 Z' : 'M0 0 C11 -12 13 -34 0 -54 C-13 -34 -11 -12 0 0 Z'}
              fill="url(#lily-petal)"
              stroke="#C76E98"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path d="M0 -6 L0 -40" stroke="#B9487A" strokeWidth="0.9" opacity="0.55" />
            <circle cx="2" cy="-20" r="0.9" fill="#9C2F5E" opacity="0.6" />
            <circle cx="-2" cy="-26" r="0.8" fill="#9C2F5E" opacity="0.6" />
          </g>
        ))}
        {/* stamens */}
        {[-60, -20, 20, 60, 100, 140].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0 Q3 -12 0 -24" stroke="#E9C77B" strokeWidth="1.1" fill="none" />
            <ellipse cx="0" cy="-25" rx="1.6" ry="3" fill="#B5573A" />
          </g>
        ))}
        <circle r="4" fill="#E9D27B" />
      </g>
    </svg>
  )
}
