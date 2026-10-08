import { useEffect, useRef, useState } from 'react'

const MAX_OFFSET = 9 // how far the pupils can travel (SVG units)
const FALLOFF = 320 // px of cursor distance at which pupils reach max travel

// Cartoon avatar: pupils follow the cursor, eyes blink now and then, click = wink + hop.
export default function Avatar({ name }: { name: string }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [blink, setBlink] = useState(false)
  const [wink, setWink] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const svg = svgRef.current
    if (!svg) return

    const look = (x: number, y: number) => {
      const r = svg.getBoundingClientRect()
      const dx = x - (r.left + r.width / 2)
      const dy = y - (r.top + r.height / 2)
      const dist = Math.hypot(dx, dy) || 1
      const t = Math.min(1, dist / FALLOFF) * MAX_OFFSET
      svg.style.setProperty('--ex', String((dx / dist) * t))
      svg.style.setProperty('--ey', String((dy / dist) * t * 0.7))
    }
    const reset = () => {
      svg.style.setProperty('--ex', '0')
      svg.style.setProperty('--ey', '0')
    }
    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY)

    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', reset)

    let blinkTimer: number
    let openTimer: number
    const scheduleBlink = () => {
      blinkTimer = window.setTimeout(() => {
        setBlink(true)
        openTimer = window.setTimeout(() => setBlink(false), 140)
        scheduleBlink()
      }, 2500 + Math.random() * 3000)
    }
    scheduleBlink()

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', reset)
      clearTimeout(blinkTimer)
      clearTimeout(openTimer)
    }
  }, [])

  useEffect(() => {
    if (!wink) return
    const t = window.setTimeout(() => setWink(false), 900)
    return () => clearTimeout(t)
  }, [wink])

  return (
    <button
      type="button"
      className={`avatar-btn${wink ? ' hop' : ''}`}
      aria-label={`${name} 캐릭터 (클릭하면 윙크)`}
      onClick={() => setWink(true)}
    >
      <svg ref={svgRef} className="photo" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="av-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dbeafe" />
            <stop offset="1" stopColor="#bfdbfe" />
          </linearGradient>
          <clipPath id="av-circle"><circle cx="200" cy="200" r="200" /></clipPath>
        </defs>
        <g clipPath="url(#av-circle)">
          <rect width="400" height="400" fill="url(#av-bg)" />
          <circle cx="90" cy="80" r="46" fill="#fff" opacity=".45" />
          <circle cx="330" cy="130" r="26" fill="#fff" opacity=".4" />
          {/* blazer */}
          <path d="M30 400 C34 330 90 305 150 296 L250 296 C310 305 366 330 370 400 Z" fill="#0d0d10" stroke="#0d0d10" strokeWidth="5" strokeLinejoin="round" />
          {/* turtleneck */}
          <path d="M150 296 L158 262 H242 L250 296 C230 318 170 318 150 296 Z" fill="#0d0d10" stroke="#0d0d10" strokeWidth="5" strokeLinejoin="round" />
          {/* neck */}
          <path d="M168 240 H232 V266 C216 276 184 276 168 266 Z" fill="#eec3a6" stroke="#2b2b30" strokeWidth="5" strokeLinejoin="round" />
          {/* ears */}
          <ellipse cx="128" cy="196" rx="12" ry="20" fill="#f6d5bd" stroke="#2b2b30" strokeWidth="5" />
          <ellipse cx="272" cy="196" rx="12" ry="20" fill="#f6d5bd" stroke="#2b2b30" strokeWidth="5" />
          {/* face */}
          <path d="M200 112 C250 112 274 150 274 196 C274 244 240 276 200 276 C160 276 126 244 126 196 C126 150 150 112 200 112 Z" fill="#f8d9c2" stroke="#2b2b30" strokeWidth="5" strokeLinejoin="round" />
          {/* hair */}
          <path d="M124 190 C112 108 160 72 206 74 C258 74 292 112 276 190 C270 160 256 138 232 126 C206 150 160 150 138 166 C132 172 127 180 124 190 Z" fill="#1d1d22" stroke="#2b2b30" strokeWidth="5" strokeLinejoin="round" />
          <path d="M170 92 C190 84 216 84 236 92" fill="none" stroke="#4a4a55" strokeWidth="5" strokeLinecap="round" opacity=".7" />
          <path d="M150 150 C170 142 190 134 214 124 M186 148 C200 142 214 138 232 130" fill="none" stroke="#4a4a55" strokeWidth="4" strokeLinecap="round" opacity=".7" />
          {/* brows */}
          <path d="M148 172 Q170 162 190 170 M210 170 Q230 162 252 172" fill="none" stroke="#1d1d22" strokeWidth="6" strokeLinecap="round" />
          {/* glasses */}
          <circle cx="170" cy="200" r="27" fill="#fff" fillOpacity=".25" stroke="#2b2b30" strokeWidth="5" />
          <circle cx="230" cy="200" r="27" fill="#fff" fillOpacity=".25" stroke="#2b2b30" strokeWidth="5" />
          {/* eyes: pupils track the cursor; eyelids scale shut on blink / wink */}
          <g className="pupils">
            <g className={`eye${blink ? ' shut' : ''}`} style={{ transformOrigin: '170px 200px' }}>
              <ellipse cx="170" cy="200" rx="6" ry="8" fill="#1d1d22" />
              <circle cx="172" cy="197" r="2.2" fill="#fff" />
            </g>
          </g>
          <g className="pupils">
            <g className={`eye${blink || wink ? ' shut' : ''}`} style={{ transformOrigin: '230px 200px' }}>
              <ellipse cx="230" cy="200" rx="6" ry="8" fill="#1d1d22" />
              <circle cx="232" cy="197" r="2.2" fill="#fff" />
            </g>
          </g>
          {wink && <path d="M219 201 Q230 192 241 201" fill="none" stroke="#1d1d22" strokeWidth="5" strokeLinecap="round" />}
          <path d="M197 198 Q200 193 203 198 M143 196 L128 190 M257 196 L272 190" fill="none" stroke="#2b2b30" strokeWidth="5" strokeLinecap="round" />
          <path d="M155 188 L165 180" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          {/* nose, mouth, blush */}
          <path d="M198 218 Q194 234 202 236" fill="none" stroke="#c98f76" strokeWidth="4" strokeLinecap="round" />
          <path d="M178 250 Q200 270 222 250" fill="#fff" stroke="#2b2b30" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="150" cy="238" rx="14" ry="8" fill="#f4a0a0" opacity=".45" />
          <ellipse cx="250" cy="238" rx="14" ry="8" fill="#f4a0a0" opacity=".45" />
        </g>
      </svg>
    </button>
  )
}
