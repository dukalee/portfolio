import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  label: string // accessible name of the dialog
  origin: DOMRect | null // the clicked card's thumbnail: the popup grows out of it and shrinks back into it
  onClose: () => void
  onArrow: (direction: -1 | 1) => void // ← / → keys
  children: (api: { requestClose: () => void; closeBtnRef: RefObject<HTMLButtonElement | null> }) => ReactNode
}

const EASE = 'cubic-bezier(.22, 1, .36, 1)'

// Shared popup frame for the video and document viewers: portal, backdrop, open/close animation,
// Esc / arrow keys, focus trap, page-scroll lock and focus restore.
export default function PopupShell({ label, origin, onClose, onArrow, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

  // Transform that maps the panel onto the card thumbnail it came from
  const fromOrigin = () => {
    const panel = panelRef.current
    if (!panel || !origin) return null
    const r = panel.getBoundingClientRect()
    const dx = origin.left + origin.width / 2 - (r.left + r.width / 2)
    const dy = origin.top + origin.height / 2 - (r.top + r.height / 2)
    return `translate(${dx}px, ${dy}px) scale(${origin.width / r.width}, ${origin.height / r.height})`
  }

  useLayoutEffect(() => {
    if (reduceMotion) return
    const from = fromOrigin()
    panelRef.current?.animate(
      [{ transform: from ?? 'translateY(24px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 460, easing: EASE },
    )
    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const requestClose = () => {
    if (closing.current) return
    closing.current = true
    if (reduceMotion || !panelRef.current) return onClose()
    const from = fromOrigin()
    const anim = panelRef.current.animate(
      [{ transform: 'none', opacity: 1 }, { transform: from ?? 'translateY(24px) scale(.96)', opacity: 0 }],
      { duration: 340, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' },
    )
    backdropRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, fill: 'forwards' })
    // Close when the animation ends, but never depend on it alone: a hidden/throttled tab may never fire `finish`.
    let done = false
    const finish = () => { if (!done) { done = true; onClose() } }
    anim.onfinish = finish
    window.setTimeout(finish, 420)
  }

  // Keyboard: Esc closes, arrows navigate, Tab stays inside the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose()
      else if (e.key === 'ArrowLeft') onArrow(-1)
      else if (e.key === 'ArrowRight') onArrow(1)
      else if (e.key === 'Tab') {
        const items = panelRef.current?.querySelectorAll<HTMLElement>('button, iframe, input')
        if (!items || items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onArrow])

  // Lock page scroll while open, and hand focus back to the card afterwards
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    document.documentElement.classList.add('modal-open')
    closeBtnRef.current?.focus()
    return () => {
      document.documentElement.classList.remove('modal-open')
      previouslyFocused?.focus?.()
    }
  }, [])

  return createPortal(
    <div className="vm" role="dialog" aria-modal="true" aria-label={label}>
      <div className="vm-backdrop" ref={backdropRef} onClick={requestClose} />
      <div className="vm-panel" ref={panelRef}>{children({ requestClose, closeBtnRef })}</div>
    </div>,
    document.body,
  )
}
