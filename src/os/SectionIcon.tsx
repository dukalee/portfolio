import type { ReactNode } from 'react'
import type { SectionId } from './sections'

// macOS-style continuous-corner squircle (superellipse, exponent 5) inside a 100x100 box.
const SQUIRCLE = (() => {
  const pts: string[] = []
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2
    const c = Math.cos(t), s = Math.sin(t)
    const x = 50 + 48 * Math.sign(c) * Math.abs(c) ** (2 / 5)
    const y = 50 + 48 * Math.sign(s) * Math.abs(s) ** (2 / 5)
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
})()

const ART: Record<SectionId, { base: [string, string]; art: (id: string) => ReactNode }> = {
  // Contacts: warm binding on the left, alphabet tabs on the right, a grey person on a white page.
  resume: {
    base: ['#fdfdfd', '#e2e2e5'],
    art: (id) => (
      <>
        <defs>
          <linearGradient id={`bind-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9915a" /><stop offset="1" stopColor="#b9693a" />
          </linearGradient>
          <linearGradient id={`person-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9aeb6" /><stop offset="1" stopColor="#6f747c" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="11" height="100" fill={`url(#bind-${id})`} />
        <rect x="11" y="0" width="1.2" height="100" fill="#000" opacity=".12" />
        <g fill="#c9ccd2">
          {[10, 21, 32, 43, 54, 65, 76, 87].map((y) => <rect key={y} x="92" y={y} width="8" height="7" rx="1.5" />)}
        </g>
        <circle cx="52" cy="38" r="15" fill={`url(#person-${id})`} />
        <path d="M24 86c0-18 12-26 28-26s28 8 28 26z" fill={`url(#person-${id})`} />
      </>
    ),
  },
  // Xcode: blueprint-blue tile with a hammer.
  projects: {
    base: ['#35b0ff', '#0a5fd8'],
    art: (id) => (
      <>
        <defs>
          <linearGradient id={`metal-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f5f8" /><stop offset=".5" stopColor="#b9bcc6" /><stop offset="1" stopColor="#7d808c" />
          </linearGradient>
          <linearGradient id={`handle-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c9d3e6" />
          </linearGradient>
        </defs>
        <g stroke="#fff" strokeOpacity=".16" strokeWidth="1">
          {[20, 40, 60, 80].map((v) => <path key={v} d={`M${v} 0V100M0 ${v}H100`} />)}
        </g>
        <g transform="rotate(40 50 52)">
          <rect x="45.5" y="30" width="9" height="58" rx="4" fill={`url(#handle-${id})`} />
          <path d="M26 20h42a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H26a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z" fill={`url(#metal-${id})`} />
          <rect x="62" y="20" width="12" height="20" rx="3" fill="#7d808c" opacity=".55" />
        </g>
      </>
    ),
  },
  // Keynote-style: a white slide with a chart on a blue tile.
  lectures: {
    base: ['#4fb4ff', '#0a63d8'],
    art: () => (
      <>
        <rect x="14" y="24" width="72" height="46" rx="5" fill="#fff" />
        <rect x="22" y="32" width="26" height="5" rx="2.5" fill="#0a63d8" />
        <rect x="22" y="42" width="18" height="3.5" rx="1.75" fill="#b9c4d6" />
        <rect x="22" y="49" width="22" height="3.5" rx="1.75" fill="#b9c4d6" />
        <g fill="#ff9f0a"><rect x="56" y="54" width="6" height="10" rx="1.5" /></g>
        <g fill="#34c759"><rect x="65" y="46" width="6" height="18" rx="1.5" /></g>
        <g fill="#0a84ff"><rect x="74" y="38" width="6" height="26" rx="1.5" /></g>
        <rect x="47" y="70" width="6" height="12" fill="#e5e8ee" />
        <rect x="36" y="82" width="28" height="4" rx="2" fill="#e5e8ee" />
      </>
    ),
  },
}

export default function SectionIcon({ id, size }: { id: SectionId; size: number }) {
  const { base, art } = ART[id]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="section-icon">
      <defs>
        <linearGradient id={`base-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={base[0]} /><stop offset="1" stopColor={base[1]} />
        </linearGradient>
        <linearGradient id={`gloss-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <clipPath id={`clip-${id}`}><path d={SQUIRCLE} /></clipPath>
      </defs>
      <path d={SQUIRCLE} fill={`url(#base-${id})`} />
      <g clipPath={`url(#clip-${id})`}>
        {art(id)}
        <rect x="0" y="0" width="100" height="55" fill={`url(#gloss-${id})`} />
      </g>
      <path d={SQUIRCLE} fill="none" stroke={`url(#rim-${id})`} strokeWidth="1.4" />
    </svg>
  )
}
