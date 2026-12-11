import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { pauseAfter } from '../lib/typing'

interface Props {
  text: string
  /** ms per character */
  speed?: number
  /** Show everything immediately (tap-to-skip). */
  skip?: boolean
  startDelay?: number
  onDone?: () => void
  className?: string
}

/**
 * Types `text` one character at a time with a blinking caret.
 * The full text is laid out invisibly underneath so the box never jumps,
 * and screen readers get the whole text at once.
 */
export function Typewriter({ text, speed = 35, skip = false, startDelay = 500, onDone, className }: Props) {
  const [count, setCount] = useState(0)
  const done = skip || count >= text.length

  useEffect(() => {
    if (skip || count >= text.length) return
    const prev = count > 0 ? text[count - 1] : ''
    const wait = count === 0 ? startDelay : speed + pauseAfter(prev) + Math.random() * 18
    const t = window.setTimeout(() => setCount((c) => c + 1), wait)
    return () => window.clearTimeout(t)
  }, [count, skip, text, speed, startDelay])

  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })
  useEffect(() => {
    if (done) onDoneRef.current?.()
  }, [done])

  const shown = done ? text : text.slice(0, count)

  return (
    <div className={clsx('grid', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap">
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 whitespace-pre-wrap" data-testid="typed-text">
        {shown}
        <span className={clsx('caret', done && 'caret-done')} />
      </span>
    </div>
  )
}
