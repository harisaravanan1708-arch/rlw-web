import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { FinishId } from '../../lib/brand'
import { damp, smoothstep } from '../../lib/motion'
import { SeatModel, type SceneSignals } from './SeatModel'

export type SceneMode = 'hero' | 'story'

export interface CarInteriorSceneProps {
  mode: SceneMode
  finish: FinishId
  /** 0…1 scroll progress for the owning section, written by the DOM side. */
  progress: RefObject<number>
  active: boolean
  reducedMotion?: boolean
  glow?: { copper: boolean; emerald: boolean }
  onContextLost?: () => void
}

/* Story camera keyframes: [progress, camera position, look target] */
type Key = { at: number; pos: THREE.Vector3; tgt: THREE.Vector3 }
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const STORY_KEYS: Key[] = [
  { at: 0.0, pos: v(3.3, 2.3, 3.6), tgt: v(0.2, 1.2, -0.2) }, // 01 bolsters three-quarter
  { at: 0.24, pos: v(2.7, 2.0, 3.0), tgt: v(0.3, 1.15, -0.25) },
  { at: 0.44, pos: v(4.2, 1.5, 4.4), tgt: v(0, 0.75, 0) }, // 02 exploded base layers
  { at: 0.6, pos: v(4.5, 1.15, 3.9), tgt: v(0, 0.65, 0) },
  { at: 0.8, pos: v(3.6, 2.4, 4.6), tgt: v(-0.3, 1.0, 0) }, // 03 cockpit sweep
  { at: 1.0, pos: v(-1.6, 2.5, 5.0), tgt: v(-0.2, 1.0, 0) },
]

function sampleKeys(p: number, outPos: THREE.Vector3, outTgt: THREE.Vector3) {
  for (let i = 0; i < STORY_KEYS.length - 1; i++) {
    const a = STORY_KEYS[i]
    const b = STORY_KEYS[i + 1]
    if (p <= b.at || i === STORY_KEYS.length - 2) {
      const t = smoothstep(a.at, b.at, p)
      outPos.lerpVectors(a.pos, b.pos, t)
      outTgt.lerpVectors(a.tgt, b.tgt, t)
      return
    }
  }
}

function Rig({
  mode,
  progress,
  reducedMotion,
  glow,
  signals,
  model,
}: Pick<CarInteriorSceneProps, 'mode' | 'progress' | 'reducedMotion' | 'glow'> & {
  signals: RefObject<SceneSignals>
  model: RefObject<THREE.Group | null>
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const look = useRef(new THREE.Vector3(0, 1, 0))
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3() }), [])

  // Compose the seat to the right of the headline on wide screens, lower on tall ones.
  useEffect(() => {
    const { width: w, height: h } = size
    if (mode === 'hero') {
      if (w / h > 1.15) camera.setViewOffset(w, h, -w * 0.17, 0, w, h)
      else camera.setViewOffset(w, h, 0, -h * 0.07, w, h)
    } else if (w >= 1024) {
      camera.setViewOffset(w, h, -w * 0.14, 0, w, h)
    } else {
      // Portrait / tablet: lift the model above the bottom chapter card.
      camera.setViewOffset(w, h, 0, h * 0.2, w, h)
    }
    return () => camera.clearViewOffset()
  }, [camera, size, mode])

  useFrame((state, dt) => {
    const p = progress.current ?? 0
    const k = damp(mode === 'hero' ? 3.5 : 4, dt)
    const s = signals.current
    const tall = size.width / size.height < 0.8

    if (mode === 'hero') {
      tmp.pos.set(4.3, 2.7, 6.0).multiplyScalar((tall ? 1.9 : 1) * (1 - p * 0.28))
      tmp.tgt.set(0, 1.15 + p * 0.2, 0)
      s.explode += (0 - s.explode) * k
      s.copper += (0.25 - s.copper) * k
      s.emerald += (0.2 - s.emerald) * k

      const g = model.current
      if (g) {
        const px = reducedMotion ? 0 : state.pointer.x
        const py = reducedMotion ? 0 : state.pointer.y
        const idle = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.08
        g.rotation.y += (px * 0.35 + p * 0.9 + idle - 0.1 - g.rotation.y) * k
        g.rotation.x += (-py * 0.06 - g.rotation.x) * k
      }
    } else {
      sampleKeys(p, tmp.pos, tmp.tgt)
      // Narrow viewports: dolly out along the same view direction so the model fits.
      if (size.width < 1024) tmp.pos.sub(tmp.tgt).multiplyScalar(tall ? 1.9 : 1.35).add(tmp.tgt)
      const explode = smoothstep(0.26, 0.44, p) * (1 - smoothstep(0.6, 0.74, p))
      const ch3 = smoothstep(0.6, 0.78, p)
      s.explode += (explode - s.explode) * k
      s.copper += (0.15 + ch3 * (glow?.copper ? 1 : 0.05) - s.copper) * k
      s.emerald += (0.12 + ch3 * (glow?.emerald ? 1 : 0.05) - s.emerald) * k
      const g = model.current
      if (g) {
        const px = reducedMotion ? 0 : state.pointer.x
        g.rotation.y += (px * 0.08 - g.rotation.y) * k
        g.rotation.x += (0 - g.rotation.x) * k
      }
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
  active,
  reducedMotion,
  glow,
  onContextLost,
}: CarInteriorSceneProps) {
  const signals = useRef<SceneSignals>({ explode: 0, copper: 0.2, emerald: 0.2 })
  const model = useRef<THREE.Group>(null)

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 34, near: 0.1, far: 60, position: mode === 'hero' ? [4.3, 2.7, 6.0] : [1.75, 1.7, 2.1] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
      }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <Rig mode={mode} progress={progress} reducedMotion={reducedMotion} glow={glow} signals={signals} model={model} />

      {/* Moody studio lighting */}
      <ambientLight intensity={0.12} />
      <spotLight position={[3.5, 6, 3.5]} angle={0.5} penumbra={0.85} intensity={90} decay={2} color="#fff3e6" />
      <pointLight position={[-3.2, 2.6, -2.8]} intensity={28} decay={2} color="#B87948" />
      <pointLight position={[3, 1.4, -3]} intensity={18} decay={2} color="#1F6E5A" />
      <directionalLight position={[-2, 3, 4]} intensity={0.35} color="#d8dcff" />

      {/* Local, procedural environment — no HDR download. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#B87948" position={[-5, 1.5, 0]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#1F6E5A" position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} position={[2, 2, 5]} scale={2} />
      </Environment>

      <group ref={model}>
        <SeatModel finish={finish} signals={signals} />
      </group>

      <ContactShadows position={[0, 0.003, 0]} scale={7} blur={2.6} far={3.2} opacity={0.7} resolution={512} color="#000000" />
    </Canvas>
  )
}
