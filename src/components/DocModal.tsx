import { useCallback, useEffect, useState } from 'react'
import PopupShell from './PopupShell'
import { ALGORITHM_IMAGES_VERSION } from '../data/resume'

type Props = {
  name: string
  dir: string // e.g. /algorithm/hash  (pages are 01.webp, 02.webp, ...)
  pages: number
  origin: DOMRect | null
  onClose: () => void
}

const pageSrc = (dir: string, n: number) => `${dir}/${String(n).padStart(2, '0')}.webp?v=${ALGORITHM_IMAGES_VERSION}`

// Document popup. Only pre-blurred page images are ever loaded (never the original file), and nothing here offers a download:
// no links, images can't be dragged or saved from a context menu, and the page is not text (it is a flat image).
export default function DocModal({ name, dir, pages, origin, onClose }: Props) {
  const [page, setPage] = useState(1)
  const step = useCallback((d: -1 | 1) => setPage((p) => Math.min(pages, Math.max(1, p + d))), [pages])

  // Warm the cache for the neighbouring pages so flipping feels instant
  useEffect(() => {
    for (const n of [page - 1, page + 1]) if (n >= 1 && n <= pages) new Image().src = pageSrc(dir, n)
  }, [page, dir, pages])

  return (
    <PopupShell label={`${name} 문서`} origin={origin} onClose={onClose} onArrow={step}>
      {({ requestClose, closeBtnRef }) => (
        <>
          <div className="vm-head">
            <h3>{name}</h3>
            <span className="vm-count">{page} / {pages}</span>
          </div>
          <div className="vm-frame doc-frame" onContextMenu={(e) => e.preventDefault()}>
            <div className="vm-tools">
              <button type="button" className="vm-btn vm-close" ref={closeBtnRef} onClick={requestClose} aria-label="닫기">✕</button>
            </div>
            <button type="button" className="doc-nav prev" onClick={() => step(-1)} disabled={page === 1} aria-label="이전 쪽">‹</button>
            <button type="button" className="doc-nav next" onClick={() => step(1)} disabled={page === pages} aria-label="다음 쪽">›</button>
            <img key={page} className="doc-img" src={pageSrc(dir, page)} alt={`${name} ${page}쪽 (뿌옇게 처리됨)`} draggable={false} />
            <span className="doc-badge">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" /></svg>
              검열 처리된 미리보기
            </span>
          </div>
        </>
      )}
    </PopupShell>
  )
}
