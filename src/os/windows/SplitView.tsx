import { useState } from 'react'
import type { ReactNode } from 'react'

export interface SplitItem {
  id: string
  title: string
  /** Small label above the title, e.g. "AI 프로젝트" */
  kind: string
  description?: string
  facts?: string[]
  /** Chip row under the facts; the placeholder shows while empty. Leave undefined to hide the row. */
  techStack?: string[]
  media?: ReactNode
  /** Custom detail body. When set it replaces the default title/description/facts layout. */
  content?: ReactNode
  action?: { label: string; href?: string; onClick?: () => void }
}

export interface SplitGroup { label: string; items: SplitItem[] }

// Finder-style window: a sidebar of titles on the left, the selected item's content on the right.
// Below 768px only one pane shows at a time (list, then detail with a back button).
export default function SplitView({ groups }: { groups: SplitGroup[] }) {
  const all = groups.flatMap((g) => g.items)
  const [id, setId] = useState(all[0]?.id)
  const [detailOpen, setDetailOpen] = useState(false)
  const item = all.find((i) => i.id === id) ?? all[0]
  if (!item) return null

  return (
    <div className={`split${detailOpen ? ' show-detail' : ''}`}>
      <nav className="side" aria-label="목차">
        {groups.map((g) => (
          <div key={g.label} className="side-group">
            <p className="side-label">{g.label}</p>
            {g.items.map((it) => (
              <button
                key={it.id}
                type="button"
                className={`side-item${it.id === item.id ? ' active' : ''}`}
                aria-current={it.id === item.id ? 'true' : undefined}
                onClick={() => { setId(it.id); setDetailOpen(true) }}
              >
                {it.title}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="pane" key={item.id}>
        <button type="button" className="back" onClick={() => setDetailOpen(false)}>‹ {item.kind}</button>
        {item.content ? <div className="detail-custom">{item.content}</div> : <>
        {item.media && <div className="detail-media">{item.media}</div>}
        <div className="detail-info">
          <p className="kind">{item.kind}</p>
          <h2>{item.title}</h2>
          <p className={`desc${item.description ? '' : ' empty'}`}>{item.description ?? '설명 준비 중'}</p>
          {item.facts && item.facts.length > 0 && <ul className="facts">{item.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
          {item.techStack && (
            <ul className="facts" aria-label="기술 스택">
              {item.techStack.length ? item.techStack.map((t) => <li key={t}>{t}</li>) : <li className="empty">기술 스택 준비 중</li>}
            </ul>
          )}
          {item.action && (item.action.href
            ? <a className="detail-action" href={item.action.href} target="_blank" rel="noreferrer">{item.action.label}</a>
            : <button type="button" className="detail-action" onClick={item.action.onClick}>{item.action.label}</button>)}
        </div>
        </>}
      </div>
    </div>
  )
}
