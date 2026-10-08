import PopupShell from './PopupShell'

type Props = {
  name: string
  videoId: string
  position: string // e.g. "2 / 4"
  origin: DOMRect | null
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

// Video popup. Drive's player is sandboxed (no popups / top navigation) and its "open in new window" corner
// is covered by the popup's own control buttons (.vm-tools).
export default function VideoModal({ name, videoId, position, origin, onClose, onPrev, onNext }: Props) {
  return (
    <PopupShell label={`${name} 영상`} origin={origin} onClose={onClose} onArrow={(d) => (d < 0 ? onPrev() : onNext())}>
      {({ requestClose, closeBtnRef }) => (
        <>
          <div className="vm-head">
            <h3>{name}</h3>
            <span className="vm-count">{position}</span>
          </div>
          <div className="vm-frame">
            {/* These controls sit on top of the player's top-right corner, which is where Drive draws its "open in new window" icon. */}
            <div className="vm-tools">
              <button type="button" className="vm-btn" onClick={onPrev} aria-label="이전 영상">‹</button>
              <button type="button" className="vm-btn" onClick={onNext} aria-label="다음 영상">›</button>
              <button type="button" className="vm-btn vm-close" ref={closeBtnRef} onClick={requestClose} aria-label="닫기">✕</button>
            </div>
            <iframe
              key={videoId}
              src={`https://drive.google.com/file/d/${videoId}/preview`}
              title={name}
              allow="autoplay; fullscreen"
              allowFullScreen
              // No allow-popups / allow-top-navigation: the player can neither open Drive in a new window nor navigate this page to it.
              sandbox="allow-scripts allow-same-origin allow-presentation"
              referrerPolicy="no-referrer"
            />
          </div>
        </>
      )}
    </PopupShell>
  )
}
