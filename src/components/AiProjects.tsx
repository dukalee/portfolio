import { useCallback, useState } from 'react'
import type { AiProject } from '../data/resume'
import VideoModal from './VideoModal'

// Cards identical in size/look to the Unity Projects cards; clicking one opens the video in a popup.
export default function AiProjects({ projects }: { projects: AiProject[] }) {
  const [open, setOpen] = useState<{ index: number; origin: DOMRect | null } | null>(null)
  const [failed, setFailed] = useState<Set<string>>(new Set())

  const step = useCallback(
    (delta: number) => setOpen((o) => (o ? { ...o, index: (o.index + delta + projects.length) % projects.length } : o)),
    [projects.length],
  )
  const onPrev = useCallback(() => step(-1), [step])
  const onNext = useCallback(() => step(1), [step])
  const onClose = useCallback(() => setOpen(null), [])

  const current = open ? projects[open.index] : null

  return (
    <>
      <div className="cards">
        {projects.map((p, i) => (
          <button
            key={p.videoId}
            type="button"
            className="card"
            aria-haspopup="dialog"
            onClick={(e) => setOpen({ index: i, origin: e.currentTarget.querySelector('.thumb')?.getBoundingClientRect() ?? null })}
          >
            <span className="thumb">
              {!failed.has(p.videoId) && (
                <img
                  src={`https://drive.google.com/thumbnail?id=${p.videoId}&sz=w800`}
                  alt={`${p.name} 영상 화면`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setFailed((f) => new Set(f).add(p.videoId))}
                />
              )}
              <span className="play" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
                PLAY
              </span>
            </span>
            <h3>{p.name}</h3>
            <small>재생하기 ▶</small>
          </button>
        ))}
      </div>
      {open && current && (
        <VideoModal
          name={current.name}
          videoId={current.videoId}
          position={`${open.index + 1} / ${projects.length}`}
          origin={open.origin}
          onClose={onClose}
          onPrev={onPrev}
          onNext={onNext}
        />
      )}
    </>
  )
}
