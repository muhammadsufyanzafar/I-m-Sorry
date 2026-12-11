import clsx from 'clsx'

/** Striped semi-transparent washi tape with torn zig-zag ends. */
export function WashiTape({ className, rotate = 8 }: { className?: string; rotate?: number }) {
  return (
    <div
      aria-hidden="true"
      className={clsx('washi pointer-events-none absolute', className)}
      style={{ transform: `rotate(${rotate}deg)` }}
    />
  )
}
