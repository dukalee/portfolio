import { useEffect, useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import type { OsWindow } from './windowManager'
import { windowSize } from './windowManager'
import type { Viewport } from './windowManager'

type Props = {
  win: OsWindow
  title: string
  focused: boolean
  narrow: boolean
  viewport: Viewport
  onFocus: () => void
  onClose: () => void
  onMove: (x: number, y: number) => void
  children: ReactNode
}

export default function Window({ win, title, focused, narrow, viewport, onFocus, onClose, onMove, children }: Props) {
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, []) // a newly opened window takes keyboard focus

  const down = (e: PointerEvent<HTMLDivElement>) => {
    onFocus()
    if (narrow || (e.target as HTMLElement).closest('button')) return
    drag.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d) onMove(d.x + e.clientX - d.px, d.y + e.clientY - d.py)
  }
  const up = () => { drag.current = null }

  const style = narrow
    ? { zIndex: 10 + win.z }
    : { zIndex: 10 + win.z, left: win.x, top: win.y, width: windowSize(viewport).w, height: windowSize(viewport).h }

  return (
    <section ref={ref} tabIndex={-1} className={`win${focused ? ' focused' : ''}`} style={style} aria-label={title} onPointerDown={onFocus} onFocusCapture={onFocus}>
      <div className="win-bar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span className="lights">
          <button type="button" className="light red" aria-label="닫기" onClick={onClose} />
          <i className="light yellow" aria-hidden="true" />
          <i className="light green" aria-hidden="true" />
        </span>
        <span className="win-title">{title}</span>
      </div>
      <div className="win-body">{children}</div>
    </section>
  )
}
