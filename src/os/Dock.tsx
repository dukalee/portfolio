import { SECTIONS } from './sections'
import type { SectionId } from './sections'
import SectionIcon from './SectionIcon'

// Icons only: the name appears in a speech-bubble tooltip on hover or keyboard focus.
export default function Dock({ openIds, onOpen }: { openIds: SectionId[]; onOpen: (id: SectionId) => void }) {
  return (
    <nav className="dock" aria-label="Dock">
      {SECTIONS.map((s) => (
        <button key={s.id} type="button" className="dock-item" aria-label={s.label} onClick={() => onOpen(s.id)}>
          <span className="tip" aria-hidden="true">{s.label}</span>
          <SectionIcon id={s.id} size={58} />
          {openIds.includes(s.id) && <i className="dock-dot" />}
        </button>
      ))}
    </nav>
  )
}
