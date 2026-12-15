import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import './laptop.css'

type Stage = 'closed' | 'open' | 'zoom'

const MODEL_URL = '/laptop.glb'
const LID_OPEN = -THREE.MathUtils.degToRad(105) // the model is closed at 0; negative X raises the front edge
const OPEN_MS = 1300
const ZOOM_MS = 1900
const REDUCED_FACTOR = 0.1
const CLICK_SLOP = 6 // px a pointer may move and still count as a click

const HINT: Record<Stage, string> = {
  closed: '노트북을 눌러 열어 보세요',
  open: '전원 버튼을 눌러 보세요',
  zoom: '',
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// The screen's lit texture: black with the site's own mark (a ring with a "D"); deliberately not Apple's logo.
function screenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 690
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.save()
  g.translate(c.width / 2, c.height / 2)
  g.scale(4, 4)
  g.translate(-32, -32)
  g.strokeStyle = '#fff'
  g.lineWidth = 4
  g.beginPath()
  g.arc(32, 32, 27, 0, Math.PI * 2)
  g.stroke()
  g.lineWidth = 4.5
  g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(23, 18)
  g.lineTo(33, 18)
  g.arc(33, 32, 14, -Math.PI / 2, Math.PI / 2)
  g.lineTo(23, 46)
  g.closePath()
  g.stroke()
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// A 3D laptop built in Blender (tools/make_laptop.py). Right-drag rotates, the wheel zooms. Open the lid, press power:
// the camera flies into the screen, then onDone hands over to the boot screen.
export default function LaptopIntro({ onDone }: { onDone: () => void }) {
  const mount = useRef<HTMLDivElement>(null)
  const [stage, setStageState] = useState<Stage>('closed')
  const stageRef = useRef<Stage>('closed')
  const advanceRef = useRef<(to: Stage) => void>(() => {})
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const setStage = (s: Stage) => {
    stageRef.current = s
    setStageState(s)
  }

  useEffect(() => {
    const host = mount.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const speed = reduced ? REDUCED_FACTOR : 1

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const sun = new THREE.DirectionalLight(0xffffff, 1.4)
    sun.position.set(3, 6, 4)
    scene.add(sun)

    const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100)
    const home = new THREE.Vector3(0, 0.55, -0.2)
    camera.position.set(0, 3.6, 5.6)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(home)
    controls.enablePan = false
    controls.enableDamping = true
    controls.minDistance = 2.2
    controls.maxDistance = 11
    controls.maxPolarAngle = Math.PI * 0.52
    // Left button is kept free for pressing the lid and the power key.
    controls.mouseButtons = { LEFT: -1 as THREE.MOUSE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }
    renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault())

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    let pivot: THREE.Object3D | null = null
    let screen: THREE.Mesh | null = null
    let power: THREE.Mesh | null = null
    let powerMat: THREE.MeshStandardMaterial | null = null
    const hit: THREE.Object3D[] = []

    let lidAnim: { start: number } | null = null
    let camAnim: { start: number; fromPos: THREE.Vector3; fromTarget: THREE.Vector3; toPos: THREE.Vector3; toTarget: THREE.Vector3 } | null = null
    let disposed = false

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return
        scene.add(gltf.scene)
        pivot = gltf.scene.getObjectByName('LidPivot') ?? null
        screen = (gltf.scene.getObjectByName('Screen') as THREE.Mesh) ?? null
        // Matte glass: the room reflection would otherwise wash the dark panel out to grey.
        if (screen) Object.assign(screen.material as THREE.MeshStandardMaterial, { roughness: 0.9, metalness: 0 })
        power = (gltf.scene.getObjectByName('PowerButton') as THREE.Mesh) ?? null
        if (power) {
          powerMat = (power.material as THREE.MeshStandardMaterial).clone()
          powerMat.emissive = new THREE.Color(0x2299ff)
          powerMat.emissiveIntensity = 0
          power.material = powerMat
          hit.push(power)
        }
        pivot?.traverse((o) => { if ((o as THREE.Mesh).isMesh) hit.push(o) })
      },
      undefined,
      () => { if (!disposed) onDoneRef.current() }, // no model: do not block the visitor
    )

    // Power on: light the screen and fly the camera in front of it.
    const powerOn = () => {
      if (!pivot || !screen) return
      const lit = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTexture(), roughness: 1, metalness: 0 })
      screen.material = lit
      pivot.updateMatrixWorld(true)
      const center = screen.getWorldPosition(new THREE.Vector3())
      const normal = new THREE.Vector3(0, -1, 0).applyQuaternion(pivot.getWorldQuaternion(new THREE.Quaternion())).normalize()
      const box = new THREE.Box3().setFromObject(screen)
      const size = box.getSize(new THREE.Vector3())
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      // Cover the viewport: the closer of the two fits.
      const dist = Math.min((size.y > size.x ? size.y : size.y * 0.92) / 2 / tan, size.x / 2 / (tan * camera.aspect)) * 0.97
      controls.enabled = false
      camAnim = {
        start: performance.now(),
        fromPos: camera.position.clone(),
        fromTarget: controls.target.clone(),
        toPos: center.clone().addScaledVector(normal, Math.max(dist, 0.5)),
        toTarget: center,
      }
    }

    advanceRef.current = (to) => {
      if (to === 'open' && stageRef.current === 'closed') {
        setStage('open')
        lidAnim = { start: performance.now() }
      } else if (to === 'zoom' && stageRef.current === 'open') {
        setStage('zoom')
        powerOn()
      }
    }

    // Left click: press what is under the pointer. Movement beyond the slop is a drag, not a click.
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (e: PointerEvent): THREE.Object3D | null => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const h = ray.intersectObjects(hit, false)[0]
      return h ? h.object : null
    }
    let down: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY } }
    const onUp = (e: PointerEvent) => {
      const d = down
      down = null
      if (!d || e.button !== 0 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_SLOP) return
      const o = pick(e)
      if (!o) return
      if (stageRef.current === 'closed') advanceRef.current('open')
      else if (stageRef.current === 'open' && o === power) advanceRef.current('zoom')
    }
    const onMove = (e: PointerEvent) => {
      const s = stageRef.current
      const o = s === 'zoom' ? null : pick(e)
      renderer.domElement.style.cursor = o && (s === 'closed' || o === power) ? 'pointer' : ''
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointermove', onMove)

    let raf = 0
    let finished = false
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (lidAnim && pivot) {
        const t = Math.min((now - lidAnim.start) / (OPEN_MS * speed), 1)
        pivot.rotation.x = LID_OPEN * ease(t)
        if (t === 1) lidAnim = null
      }
      if (powerMat) powerMat.emissiveIntensity = stageRef.current === 'open' ? 0.5 + 0.5 * Math.sin(now / 260) : 0
      if (camAnim) {
        const t = Math.min((now - camAnim.start) / (ZOOM_MS * speed), 1)
        const e = ease(t)
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, e)
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, e)
        camera.lookAt(controls.target)
        if (t === 1 && !finished) {
          finished = true
          onDoneRef.current()
        }
      } else {
        controls.update()
      }
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      controls.dispose()
      pmrem.dispose()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
          ;(Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className={`lp-scene lp-${stage}`}>
      <div className="lp-canvas" ref={mount} />
      {stage !== 'zoom' && (
        <div className="lp-ui">
          <button type="button" className="lp-hint" onClick={() => advanceRef.current(stage === 'closed' ? 'open' : 'zoom')}>
            {HINT[stage]}
          </button>
          <p className="lp-tip">우클릭 드래그: 회전 · 휠: 확대/축소</p>
        </div>
      )}
      {stage !== 'zoom' && (
        <button type="button" className="lp-skip" onClick={onDone}>건너뛰기</button>
      )}
    </div>
  )
}
