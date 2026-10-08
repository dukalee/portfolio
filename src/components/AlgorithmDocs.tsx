import { useCallback, useState } from 'react'
import { ALGORITHM_IMAGES_VERSION } from '../data/resume'
import type { AlgorithmDoc } from '../data/resume'
import DocModal from './DocModal'

// Cards identical in size/look to the AI / Unity cards; clicking one opens the (blurred) document in a popup.
export default function AlgorithmDocs({ docs }: { docs: AlgorithmDoc[] }) {
  const [open, setOpen] = useState<{ index: number; origin: DOMRect | null } | null>(null)
  const onClose = useCallback(() => setOpen(null), [])

  return (
    <>
      <div className="cards">
        {docs.map((d, i) => (
          <button
            key={d.dir}
            type="button"
            className="card"
            aria-haspopup="dialog"
            onClick={(e) => setOpen({ index: i, origin: e.currentTarget.querySelector('.thumb')?.getBoundingClientRect() ?? null })}
          >
            <span className="thumb" onContextMenu={(e) => e.preventDefault()}>
              <img src={`${d.dir}/01.webp?v=${ALGORITHM_IMAGES_VERSION}`} alt={`${d.name} 표지 (뿌옇게 처리됨)`} loading="lazy" draggable={false} />
              <span className="play" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
                VIEW
              </span>
            </span>
            <h3>{d.name}</h3>
            <small>{d.pages}쪽 보기 ▶</small>
          </button>
        ))}
      </div>
      {open && <DocModal name={docs[open.index].name} dir={docs[open.index].dir} pages={docs[open.index].pages} origin={open.origin} onClose={onClose} />}
    </>
  )
}
