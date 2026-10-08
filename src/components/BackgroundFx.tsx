import { useEffect, useRef } from 'react'

const LINK_DIST = 140 // px: particles closer than this get joined by a line
const MOUSE_DIST = 180 // px: cursor links to particles within this radius
const SPEED = 0.22

type Particle = { x: number; y: number; vx: number; vy: number; r: number }

// Page background effects: slow aurora blobs, a spotlight that lights the dot grid around the mouse,
// and a particle network whose dots drift, link up when close, and reach toward the cursor.
export default function BackgroundFx() {
  const ref = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Cursor spotlight on the dot grid
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, active = false

    // Ease the spotlight toward the pointer so it trails slightly instead of snapping.
    const loop = () => {
      cx += (tx - cx) * 0.18
      cy += (ty - cy) * 0.18
      el.style.setProperty('--mx', `${cx}px`)
      el.style.setProperty('--my', `${cy}px`)
      raf = Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (!active) {
        active = true
        cx = e.clientX
        cy = e.clientY
        el.classList.add('on')
      }
      tx = e.clientX
      ty = e.clientY
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const onLeave = () => {
      active = false
      el.classList.remove('on')
    }

    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Particle network
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0, h = 0, raf = 0
    let particles: Particle[] = []
    const mouse = { x: -9999, y: -9999, on: false }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.max(28, Math.min(90, Math.round((w * h) / 17000)))
      particles = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2
        const speed = SPEED * (0.4 + Math.random() * 0.9)
        return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 1 + Math.random() * 1.4 }
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        if (!still) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < -10) p.x = w + 10
          else if (p.x > w + 10) p.x = -10
          if (p.y < -10) p.y = h + 10
          else if (p.y > h + 10) p.y = -10
        }
      }
      // particle-to-particle links
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < LINK_DIST) {
            ctx.strokeStyle = `rgba(88, 170, 255, ${(1 - d / LINK_DIST) * 0.28})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        // cursor links, brighter and thicker than the ambient ones
        if (mouse.on) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y)
          if (d < MOUSE_DIST) {
            ctx.strokeStyle = `rgba(150, 210, 255, ${(1 - d / MOUSE_DIST) * 0.65})`
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.stroke()
            if (!still) {
              // gently pulled toward the cursor
              a.x += (mouse.x - a.x) * 0.004
              a.y += (mouse.y - a.y) * 0.004
            }
          }
        }
      }
      // dots
      for (const p of particles) {
        ctx.fillStyle = 'rgba(160, 215, 255, 0.75)'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.on = true
    }
    const onLeave = () => { mouse.on = false }

    resize()
    draw()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="bg-fx" ref={ref} aria-hidden="true">
      <span className="aurora a1" />
      <span className="aurora a2" />
      <span className="aurora a3" />
      <canvas className="bg-net" ref={canvasRef} />
    </div>
  )
}
