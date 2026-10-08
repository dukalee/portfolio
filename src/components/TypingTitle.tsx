import { useEffect, useState } from 'react'
import Cat from './Cat'

const TYPE_MS = 70
const DELETE_MS = 35
const HOLD_MS = 1800
const GAP_MS = 350

// Types each " · "-separated phrase of the title in turn, then deletes it and moves on to the next.
// The full title is rendered invisibly in the same grid cell so the box never changes size while typing.
export default function TypingTitle({ text }: { text: string }) {
  const phrases = text.split(' · ')
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(reduceMotion ? text : '')

  useEffect(() => {
    if (reduceMotion || phrases.length === 0) return
    let phrase = 0
    let length = 0
    let deleting = false
    let timer: number

    const tick = () => {
      const current = phrases[phrase]
      if (!deleting) {
        length += 1
        setShown(current.slice(0, length))
        if (length === current.length) {
          deleting = true
          timer = window.setTimeout(tick, HOLD_MS)
          return
        }
        timer = window.setTimeout(tick, TYPE_MS)
      } else {
        length -= 1
        setShown(current.slice(0, length))
        if (length === 0) {
          deleting = false
          phrase = (phrase + 1) % phrases.length
          timer = window.setTimeout(tick, GAP_MS)
          return
        }
        timer = window.setTimeout(tick, DELETE_MS)
      }
    }

    timer = window.setTimeout(tick, 600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <p className="title typing">
      <Cat />
      <span className="sr-only">{text}</span>
      <span className="typing-wrap" aria-hidden="true">
        <span className="typing-size">{text}</span>
        <span className="typing-live">
          {shown}
          {!reduceMotion && <span className="caret" />}
        </span>
      </span>
    </p>
  )
}
