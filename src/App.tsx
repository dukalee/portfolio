import { Suspense, lazy, useEffect, useState } from 'react'
import { resume } from './data/resume'
import { SEEN_KEY, initialPhase, nextPhase, phaseDuration, skipPhase } from './os/bootSequence'
import type { Phase } from './os/bootSequence'
import BootScreen from './os/BootScreen'
import HelloScreen from './os/HelloScreen'
import LoginScreen from './os/LoginScreen'
import Desktop from './os/Desktop'
import { useViewport } from './os/useViewport'

// three.js is only needed for the intro, so it loads as its own chunk.
const LaptopIntro = lazy(() => import('./os/LaptopIntro'))

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [phase, setPhase] = useState<Phase>(() => initialPhase(sessionStorage.getItem(SEEN_KEY) === '1'))
  const { narrow } = useViewport()
  const ms = phaseDuration(phase, { reduced: reducedMotion(), narrow })

  // Timed phases advance on their own; the cleanup keeps StrictMode's double mount from leaving a stray timer.
  useEffect(() => {
    if (ms === null) return
    const t = window.setTimeout(() => setPhase((p) => nextPhase(p)), ms)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Any click or key during the animation jumps to the login screen.
  useEffect(() => {
    if (phase !== 'boot' && phase !== 'hello') return
    const skip = (e: Event) => {
      // preventDefault stops the keypress that follows from clicking the Enter button that is about to appear
      if (e.type === 'keydown') e.preventDefault()
      setPhase((p) => skipPhase(p))
    }
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip)
    return () => {
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'desktop') sessionStorage.setItem(SEEN_KEY, '1')
  }, [phase])

  switch (phase) {
    case 'laptop': return <Suspense fallback={<div className="boot" />}><LaptopIntro onDone={() => setPhase('boot')} /></Suspense>
    case 'boot': return <BootScreen ms={ms ?? 0} />
    case 'hello': return <HelloScreen ms={ms ?? 0} />
    case 'login': return <LoginScreen name={resume.name} title={resume.title} onEnter={() => setPhase('desktop')} />
    case 'desktop': return <Desktop name={resume.name} />
  }
}
