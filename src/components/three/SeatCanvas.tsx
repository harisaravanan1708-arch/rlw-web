import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { Spec } from '../../data/configurator'
import { prefersReducedMotion } from '../../lib/scroll'
import { SeatModel } from './SeatModel'

/** Rotates gently until the visitor takes over, then resumes after a pause. */
function useAutoRotate() {
  const [rotating, setRotating] = useState(() => !prefersReducedMotion())
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return {
    rotating,
    onStart: () => {
      window.clearTimeout(timer.current)
      setRotating(false)
    },
    onEnd: () => {
      window.clearTimeout(timer.current)
      if (!prefersReducedMotion()) timer.current = window.setTimeout(() => setRotating(true), 3500)
    },
  }
}

export default function SeatCanvas({ spec }: { spec: Spec }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const auto = useAutoRotate()

  // Stop rendering while the studio is off screen.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={wrap} className="absolute inset-0" data-testid="seat-canvas">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? 'always' : 'demand'}
        camera={{ position: [4.4, 2.1, 6], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          // Let one-finger vertical drags scroll the page; horizontal drags rotate the seat.
          gl.domElement.style.touchAction = 'pan-y'
        }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, 2, -3]} intensity={0.7} color="#ffd9d0" />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[5, 1.5, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} />
          <Lightformer form="ring" intensity={1.4} color="#ffe6e0" position={[0, 2, 6]} scale={4} />
        </Environment>
        <Suspense fallback={null}>
          <SeatModel spec={spec} />
        </Suspense>
        <ContactShadows position={[0, -0.9, 0.6]} opacity={0.45} scale={12} blur={2.6} far={3} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={auto.rotating}
          autoRotateSpeed={0.9}
          enableDamping
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 0.9, 0.7]}
          onStart={auto.onStart}
          onEnd={auto.onEnd}
        />
      </Canvas>
    </div>
  )
}
