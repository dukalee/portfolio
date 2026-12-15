import { useEffect, useState } from 'react'
import Logo from './Logo'

const MENUS = ['파일', '편집', '보기', '이동', '윈도우', '도움말']
const fmt = () => new Date().toLocaleString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' })

export default function MenuBar({ name }: { name: string }) {
  const [now, setNow] = useState(fmt)
  useEffect(() => {
    const t = window.setInterval(() => setNow(fmt()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return (
    <header className="menubar">
      <Logo size={16} />
      <b>{name}</b>
      <span className="menus" aria-hidden="true">{MENUS.map((m) => <span key={m}>{m}</span>)}</span>
      <time>{now}</time>
    </header>
  )
}
