import { useEffect, useState } from 'react'
import { isNarrowViewport } from './windowManager'
import type { Viewport } from './windowManager'

const read = (): Viewport => ({ w: window.innerWidth, h: window.innerHeight })

export function useViewport(): { viewport: Viewport; narrow: boolean } {
  const [viewport, setViewport] = useState<Viewport>(read)
  useEffect(() => {
    const onResize = () => setViewport(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return { viewport, narrow: isNarrowViewport(viewport) }
}
