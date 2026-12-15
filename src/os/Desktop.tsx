import { useEffect, useReducer } from 'react'
import { SECTIONS } from './sections'
import type { SectionId } from './sections'
import { initialWindows, windowsReducer } from './windowManager'
import { useViewport } from './useViewport'
import MenuBar from './MenuBar'
import Dock from './Dock'
import Window from './Window'
import { renderWindowContent } from './windows'

export default function Desktop({ name }: { name: string }) {
  const [state, dispatch] = useReducer(windowsReducer, initialWindows)
  const { viewport, narrow } = useViewport()

  const open = (id: SectionId) => dispatch({ type: 'open', id, viewport, single: narrow })

  useEffect(() => { dispatch({ type: 'clamp', viewport }) }, [viewport])

  const top = Math.max(0, ...state.windows.map((w) => w.z))
  return (
    <div className="desktop">
      <MenuBar name={name} />
      {state.windows.map((w) => (
        <Window
          key={w.id}
          win={w}
          title={SECTIONS.find((s) => s.id === w.id)!.label}
          focused={w.z === top}
          narrow={narrow}
          viewport={viewport}
          onFocus={() => dispatch({ type: 'focus', id: w.id })}
          onClose={() => dispatch({ type: 'close', id: w.id })}
          onMove={(x, y) => dispatch({ type: 'move', id: w.id, x, y, viewport })}
        >
          {renderWindowContent(w.id)}
        </Window>
      ))}
      <Dock openIds={state.windows.map((w) => w.id)} onOpen={open} />
    </div>
  )
}
