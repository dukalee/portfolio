import { useEffect, useRef } from 'react'

export default function LoginScreen({ name, title, onEnter }: { name: string; title: string; onEnter: () => void }) {
  const done = useRef(false)
  const shownAt = useRef(performance.now())
  const enter = () => {
    // Belt and braces: a keypress that was still in flight when this screen appeared must not log in.
    if (done.current || performance.now() - shownAt.current < 300) return
    done.current = true
    onEnter()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return
      e.preventDefault() // stops a focused button from also firing its own click
      enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="login">
      <img className="login-avatar" src="/avatar.svg" alt="" width={112} height={112} />
      <h1>{name}</h1>
      <p className="login-title">{title}</p>
      <button type="button" className="login-enter" onClick={enter} autoFocus>Enter</button>
    </div>
  )
}
