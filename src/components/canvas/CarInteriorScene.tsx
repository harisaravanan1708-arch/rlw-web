import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { FinishId, ZoneId } from '../../lib/brand'
import type { DragState } from '../useDragYaw'
import { damp, smoothstep } from '../../lib/motion'
import { CabinModel, PART_IDS, ZONE_ANCHOR, ZONE_PARTS, emptyWeights, type CabinSignals } from './CabinModel'
import { CarBody } from './CarBody'
import { GROUND_Y } from './carProfile'

export type SceneMode = 'hero' | 'story' | 'explorer'

export interface CarInteriorSceneProps {
  mode: SceneMode
  finish: FinishId
  /** 0…1 scroll progress of the owning section (hero / story). */
  progress?: RefObject<number>
  /** Focused zone (explorer). */
  focus?: ZoneId | null
  /** Pinned label for the explorer marker. */
  pinLabel?: string
  /** Extra yaw (radians) from pointer-drag on the stage, eased back to 0 by the rig. */
  dragYaw?: RefObject<DragState>
  active: boolean
  reducedMotion?: boolean
  onContextLost?: () => void
}

type Shot = { pos: THREE.Vector3; tgt: THREE.Vector3 }
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Camera framing per zone (cabin faces −Z; camera mostly on the cut-away +X side). */
const SHOTS: Record<ZoneId | 'overview', Shot> = {
  overview: { pos: v(9.6, 3.1, -9.4), tgt: v(0, 0.6, -0.3) },
  roof: { pos: v(2.7, 1.3, -0.2), tgt: v(-0.25, 1.95, 0.35) },
  pillars: { pos: v(2.9, 1.7, -0.3), tgt: v(-1.0, 1.5, 0.35) },
  'seats-floor': { pos: v(2.9, 2.6, -2.2), tgt: v(0.15, 0.45, 0.15) },
  doors: { pos: v(4.0, 1.3, -1.7), tgt: v(1.25, 0.45, 0.15) },
  'full-cabin': { pos: v(4.3, 3.3, -2.9), tgt: v(0, 0.55, 0.25) },
  cockpit: { pos: v(2.5, 2.25, -0.35), tgt: v(0.3, 0.95, -1.1) },
}

/* Story: Upholstery & Stitching → Acoustic Damping → Roof & Cockpit Restoration */
const STORY_KEYS: { at: number; shot: Shot; zone: ZoneId }[] = [
  { at: 0.0, shot: SHOTS['seats-floor'], zone: 'seats-floor' },
  { at: 0.26, shot: { pos: v(2.4, 2.0, -1.7), tgt: v(0.45, 0.6, 0.0) }, zone: 'seats-floor' },
  { at: 0.42, shot: SHOTS.doors, zone: 'doors' },
  { at: 0.6, shot: { pos: v(4.4, 1.1, -0.6), tgt: v(1.3, 0.45, 0.2) }, zone: 'doors' },
  { at: 0.76, shot: { pos: v(3.3, 3.5, 1.5), tgt: v(0.0, 1.9, -0.3) }, zone: 'roof' },
  { at: 1.0, shot: SHOTS.cockpit, zone: 'cockpit' },
]

function sampleStory(p: number, outPos: THREE.Vector3, outTgt: THREE.Vector3): ZoneId {
  for (let i = 0; i < STORY_KEYS.length - 1; i++) {
    const a = STORY_KEYS[i]
    const b = STORY_KEYS[i + 1]
    if (p <= b.at || i === STORY_KEYS.length - 2) {
      const t = smoothstep(a.at, b.at, p)
      outPos.lerpVectors(a.shot.pos, b.shot.pos, t)
      outTgt.lerpVectors(a.shot.tgt, b.shot.tgt, t)
      return t < 0.5 ? a.zone : b.zone
    }
  }
  return 'cockpit'
}

function Rig({
  mode,
  progress,
  focus,
  dragYaw,
  reducedMotion,
  signals,
  model,
  rim,
  pin,
}: Pick<CarInteriorSceneProps, 'mode' | 'progress' | 'focus' | 'dragYaw' | 'reducedMotion'> & {
  signals: RefObject<CabinSignals>
  model: RefObject<THREE.Group | null>
  rim: RefObject<THREE.PointLight | null>
  pin: RefObject<THREE.Group | null>
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const look = useRef(new THREE.Vector3(0, 0.8, 0))
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), anchor: new THREE.Vector3() }), [])

  useEffect(() => {
    const { width: w, height: h } = size
    const wide = w / h > 1.15
    if (mode === 'hero') {
      if (wide) camera.setViewOffset(w, h, -w * 0.2, 0, w, h)
      else camera.setViewOffset(w, h, 0, -h * 0.06, w, h)
    } else if (mode === 'story') {
      if (w >= 1024) camera.setViewOffset(w, h, -w * 0.14, 0, w, h)
      else camera.setViewOffset(w, h, 0, h * 0.2, w, h)
    } else {
      camera.clearViewOffset()
    }
    return () => camera.clearViewOffset()
  }, [camera, size, mode])

  useFrame((state, dt) => {
    const p = progress?.current ?? 0
    const k = damp(mode === 'explorer' ? 2.6 : 3.5, dt)
    const s = signals.current
    const aspect = size.width / size.height
    let zone: ZoneId | null = null

    if (mode === 'hero') {
      tmp.pos.copy(SHOTS.overview.pos)
      tmp.tgt.copy(SHOTS.overview.tgt)
      tmp.pos.sub(tmp.tgt).multiplyScalar(1 - p * 0.22).add(tmp.tgt)
      tmp.tgt.y += p * 0.2
    } else if (mode === 'story') {
      zone = sampleStory(p, tmp.pos, tmp.tgt)
    } else {
      zone = focus ?? null
      const shot = SHOTS[zone ?? 'overview']
      tmp.pos.copy(shot.pos)
      tmp.tgt.copy(shot.tgt)
    }

    // Narrow / portrait viewports: dolly out along the view direction so the subject fits.
    const dolly = (aspect < 0.8 ? (mode === 'hero' ? 1.85 : 1.55) : aspect < 1.25 ? 1.22 : 1) * (mode === 'explorer' && zone !== 'cockpit' ? 1.3 : 1)
    if (dolly !== 1) tmp.pos.sub(tmp.tgt).multiplyScalar(dolly).add(tmp.tgt)

    // Focus weights per part.
    const active = zone ? ZONE_PARTS[zone] : []
    for (const id of PART_IDS) {
      const target = active.includes(id) ? 1 : 0
      s.weights[id] += (target - s.weights[id]) * damp(3, dt)
    }

    // Exterior → cut-away: the hero opens the shell as you scroll; story/explorer stay opened.
    const revealTarget = mode === 'hero' ? smoothstep(0.2, 0.85, p) : 1
    s.reveal += (revealTarget - s.reveal) * damp(2.4, dt)

    // Copper rim highlight follows the focused zone.
    if (rim.current) {
      const a = zone ? ZONE_ANCHOR[zone] : [0, 1.4, 0]
      tmp.anchor.set(a[0] + 0.9, a[1] + 0.7, a[2] + 0.9)
      rim.current.position.lerp(tmp.anchor, k)
      rim.current.intensity += ((zone ? 7 : 0) - rim.current.intensity) * k
    }
    if (pin.current && zone) {
      const a = ZONE_ANCHOR[zone]
      tmp.anchor.set(a[0], a[1], a[2])
      pin.current.position.lerp(tmp.anchor, k)
    }

    // Model yaw: pointer parallax + drag (eased home) + hero scroll turn.
    const g = model.current
    if (g) {
      const px = reducedMotion ? 0 : state.pointer.x
      const py = reducedMotion ? 0 : state.pointer.y
      const d = dragYaw?.current
      if (d && !d.held) d.yaw *= 1 - damp(0.9, dt)
      const drag = d?.yaw ?? 0
      let yaw = drag
      if (mode === 'hero') {
        const idle = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.3) * 0.06
        yaw += px * 0.25 + p * 0.5 + idle
        g.rotation.x += (-py * 0.04 - g.rotation.x) * k
      } else {
        yaw += px * (mode === 'explorer' ? 0.06 : 0.05)
        g.rotation.x += (0 - g.rotation.x) * k
      }
      g.rotation.y += (yaw - g.rotation.y) * k
    }

    camera.position.lerp(tmp.pos, k)
    look.current.lerp(tmp.tgt, k)
    camera.lookAt(look.current)
  })

  return null
}

export default function CarInteriorScene({
  mode,
  finish,
  progress,
  focus,
  pinLabel,
  dragYaw,
  active,
  reducedMotion,
  onContextLost,
}: CarInteriorSceneProps) {
  const signals = useRef<CabinSignals>({ weights: emptyWeights(), reveal: mode === 'hero' ? 0 : 1 })
  const model = useRef<THREE.Group>(null)
  const rim = useRef<THREE.PointLight>(null)
  const pin = useRef<THREE.Group>(null)
  const pinEl = useRef<HTMLDivElement>(null)
  const showPin = mode === 'explorer' && !!focus
  // R3F force-loses the context when we deliberately unmount; only report losses while mounted.
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  return (
    <div className="relative h-full w-full">
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 34, near: 0.1, far: 60, position: [4.9, 2.45, -2.3] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.92
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          if (mounted.current) onContextLost?.()
        })
      }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <Rig
        mode={mode}
        progress={progress}
        focus={focus}
        dragYaw={dragYaw}
        reducedMotion={reducedMotion}
        signals={signals}
        model={model}
        rim={rim}
        pin={pin}
      />

      <hemisphereLight args={['#ffffff', '#d5d9e0', 0.45]} />
      <directionalLight position={[4, 9, -3]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-6, 4, 5]} intensity={0.3} color="#f1f4f8" />
      <pointLight position={[0, 1.7, 0.3]} intensity={2.4} decay={2} color="#fff4e8" />
      <pointLight ref={rim} position={[1, 2, 1]} intensity={0} distance={4} decay={2} color="#d98a52" />

      {/* White cyclorama studio: overhead softbox strips + side panels, all local (no HDR download). */}
      <Environment resolution={256} frames={1} background={false} environmentIntensity={0.75}>
        <color attach="background" args={['#c9ced6']} />
        {[-3, -1, 1, 3].map((z) => (
          <Lightformer key={z} form="rect" intensity={2} position={[0, 6, z]} rotation-x={Math.PI / 2} scale={[9, 0.7, 1]} />
        ))}
        <Lightformer form="rect" intensity={1} position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[14, 3, 1]} />
        <Lightformer form="rect" intensity={1} position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[14, 3, 1]} />
        {/* dark studio floor in the reflections gives the paint its shape */}
        <Lightformer form="rect" intensity={1} color="#1e2229" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[30, 30, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffe9d6" position={[0, 2, -9]} scale={[12, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[4, 3, 6]} scale={2.5} />
      </Environment>

      <group ref={model}>
        <CabinModel finish={finish} signals={signals} />
        <CarBody signals={signals} />
        <ContactShadows position={[0, GROUND_Y + 0.005, -0.3]} scale={[7, 12]} blur={2.2} far={3.2} opacity={0.5} resolution={512} color="#0f172a" />
        <group ref={pin} />
      </group>

      {showPin && <PinProjector pin={pin} el={pinEl} />}
    </Canvas>
    {showPin && <PinMarker ref={pinEl} label={pinLabel} />}
    </div>
  )
}

/**
 * Explorer marker. A plain DOM overlay beside the canvas (not drei <Html>, whose separate
 * React root threw removeChild errors when the stage unmounted); projected every frame.
 */
const _p = new THREE.Vector3()
function PinProjector({ pin, el }: { pin: RefObject<THREE.Group | null>; el: RefObject<HTMLDivElement | null> }) {
  useFrame(({ camera, size }) => {
    const g = pin.current
    const node = el.current
    if (!g || !node) return
    g.getWorldPosition(_p).project(camera)
    const visible = _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1
    const x = ((_p.x + 1) / 2) * size.width
    const y = ((1 - _p.y) / 2) * size.height
    node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-6px, -50%)`
    node.style.opacity = visible ? '1' : '0'
  })
  return null
}

function PinMarker({ ref, label }: { ref: RefObject<HTMLDivElement | null>; label?: string }) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-20 flex items-center gap-2 whitespace-nowrap opacity-0 transition-opacity duration-300 will-change-transform"
    >
      <span className="relative flex h-3 w-3">
        <span className="absolute inset-0 animate-ping rounded-full bg-copper/70" />
        <span className="relative h-3 w-3 rounded-full border-2 border-copper-light bg-obsidian" />
      </span>
      {label && <span className="hud rounded-full bg-obsidian/80 px-2 py-1 text-[9.5px] text-copper-light ring-1 ring-copper/40">{label}</span>}
    </div>
  )
}
