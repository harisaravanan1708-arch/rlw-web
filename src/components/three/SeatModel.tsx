import { Line, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { materialOf, paletteOf, vehicleOf, type MaterialSpec, type Spec, type UpgradeId } from '../../data/configurator'
import { GlbSeat } from './GlbSeat'
import { getTextures } from './textures'

const GLB_URL = import.meta.env.VITE_SEAT_GLB_URL
const CRIMSON = '#d32f2f'
const target = new THREE.Color()

/** Leather or suede. Colours ease towards their target so palette changes glide instead of snapping. */
function Hide({ spec, color, insert }: { spec: MaterialSpec; color: string; insert?: boolean }) {
  const ref = useRef<THREE.MeshPhysicalMaterial>(null)
  const textures = getTextures()
  useFrame((_, delta) => {
    ref.current?.color.lerp(target.set(color), 1 - Math.exp(-delta * 8))
  })
  const map = insert && spec.perforated ? textures.perf : null
  return (
    <meshPhysicalMaterial
      ref={ref}
      color={color}
      roughness={spec.roughness}
      clearcoat={spec.clearcoat}
      clearcoatRoughness={0.45}
      sheen={spec.sheen}
      sheenRoughness={0.5}
      sheenColor="#ffffff"
      bumpMap={insert ? textures[spec.bump] : textures.grain}
      bumpScale={insert ? spec.bumpScale : 0.5}
      {...(map ? { map } : {})}
    />
  )
}

/** A selectable part: a faint ghost until its upgrade is switched on, then solid with a brief crimson pulse. */
function PartMaterial({ active, color, roughness = 0.6, bump }: { active: boolean; color: string; roughness?: number; bump?: THREE.Texture }) {
  const ref = useRef<THREE.MeshStandardMaterial>(null)
  const pulse = useRef(0)
  const was = useRef(active)
  useFrame((_, delta) => {
    const m = ref.current
    if (!m) return
    if (active && !was.current) pulse.current = 1
    was.current = active
    pulse.current = Math.max(0, pulse.current - delta * 1.1)
    m.opacity += ((active ? 1 : 0) - m.opacity) * (1 - Math.exp(-delta * 7))
    m.visible = m.opacity > 0.01
    m.emissiveIntensity = pulse.current * 1.4
    m.depthWrite = m.opacity > 0.9
    m.color.lerp(target.set(color), 1 - Math.exp(-delta * 8))
  })
  return (
    <meshStandardMaterial
      ref={ref}
      transparent
      opacity={0}
      color={color}
      roughness={roughness}
      metalness={0.05}
      emissive={CRIMSON}
      emissiveIntensity={0}
      {...(bump ? { bumpMap: bump, bumpScale: 1.5 } : {})}
    />
  )
}

/** Dashed stitching just above a surface. */
function Stitch({ points, color }: { points: [number, number, number][]; color: string }) {
  return <Line points={points} color={color} lineWidth={1.8} dashed dashSize={0.045} gapSize={0.032} />
}

/** Rounded-rectangle outline in the XZ plane (cushion) or XY plane (backrest). */
function outline(w: number, h: number, plane: 'xz' | 'xy', offset: number, c: [number, number, number] = [0, 0, 0]): [number, number, number][] {
  const r = Math.min(w, h) * 0.12
  const x = w / 2
  const y = h / 2
  const path: [number, number][] = []
  const corner = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 5; i++) {
      const a = from + (i / 5) * (Math.PI / 2)
      path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
    }
  }
  corner(x - r, y - r, 0)
  corner(-x + r, y - r, Math.PI / 2)
  corner(-x + r, -y + r, Math.PI)
  corner(x - r, -y + r, Math.PI * 1.5)
  path.push(path[0])
  return path.map(([a, b]) => (plane === 'xz' ? [c[0] + a, c[1] + offset, c[2] + b] : [c[0] + a, c[1] + b, c[2] + offset]))
}

function circle(radius: number, segments = 48): [number, number, number][] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2
    return [Math.cos(a) * radius, Math.sin(a) * radius, 0]
  })
}

function Seat({ spec }: { spec: Spec }) {
  const material = materialOf(spec)
  const palette = paletteOf(spec)
  const chrome = useMemo(() => ({ color: '#9a9ea6', metalness: 1, roughness: 0.25 }), [])

  return (
    <group>
      {/* seat rails */}
      <mesh position={[0, 0.1, 0.1]}>
        <boxGeometry args={[1.15, 0.12, 1.3]} />
        <meshStandardMaterial color="#1b1c1f" metalness={0.8} roughness={0.4} />
      </mesh>

      {/* cushion */}
      <RoundedBox args={[1.05, 0.26, 1.12]} radius={0.1} smoothness={4} position={[0, 0.34, 0.1]}>
        <Hide spec={material} color={palette.bolster} />
      </RoundedBox>
      <RoundedBox args={[0.64, 0.06, 0.88]} radius={0.025} smoothness={4} position={[0, 0.49, 0.12]}>
        <Hide spec={material} color={palette.main} insert />
      </RoundedBox>
      {([-1, 1] as const).map((side) => (
        <RoundedBox key={side} args={[0.2, 0.32, 1.14]} radius={0.08} smoothness={4} position={[side * 0.47, 0.45, 0.1]} rotation={[0, 0, -side * 0.14]}>
          <Hide spec={material} color={palette.bolster} />
        </RoundedBox>
      ))}
      <Stitch points={outline(0.6, 0.84, 'xz', 0.525, [0, 0, 0.12])} color={palette.stitch} />
      <Stitch points={[[-0.12, 0.525, -0.3], [-0.12, 0.525, 0.54]]} color={palette.stitch} />
      <Stitch points={[[0.12, 0.525, -0.3], [0.12, 0.525, 0.54]]} color={palette.stitch} />

      {/* backrest */}
      <group position={[0, 0.5, -0.46]} rotation={[-0.17, 0, 0]}>
        <RoundedBox args={[1.02, 1.42, 0.26]} radius={0.11} smoothness={4} position={[0, 0.72, 0]}>
          <Hide spec={material} color={palette.bolster} />
        </RoundedBox>
        <RoundedBox args={[0.62, 1.08, 0.06]} radius={0.03} smoothness={4} position={[0, 0.74, 0.14]}>
          <Hide spec={material} color={palette.main} insert />
        </RoundedBox>
        {([-1, 1] as const).map((side) => (
          <RoundedBox key={side} args={[0.2, 1.2, 0.4]} radius={0.09} smoothness={4} position={[side * 0.5, 0.7, 0.1]} rotation={[0, -side * 0.28, 0]}>
            <Hide spec={material} color={palette.bolster} />
          </RoundedBox>
        ))}
        <Stitch points={outline(0.58, 1.04, 'xy', 0.175, [0, 0.74, 0])} color={palette.stitch} />
        <Stitch points={[[-0.12, 0.28, 0.175], [-0.12, 1.2, 0.175]]} color={palette.stitch} />
        <Stitch points={[[0.12, 0.28, 0.175], [0.12, 1.2, 0.175]]} color={palette.stitch} />

        {/* headrest */}
        <RoundedBox args={[0.54, 0.36, 0.22]} radius={0.1} smoothness={4} position={[0, 1.68, 0.02]}>
          <Hide spec={material} color={palette.main} insert />
        </RoundedBox>
        <Stitch points={outline(0.46, 0.28, 'xy', 0.125, [0, 1.68, 0.02])} color={palette.stitch} />
        {([-1, 1] as const).map((side) => (
          <mesh key={side} position={[side * 0.17, 1.4, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.32, 12]} />
            <meshStandardMaterial {...chrome} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Upgrade parts around the seat, in the seat's own space. */
function Upgrades({ spec }: { spec: Spec }) {
  const textures = getTextures()
  const palette = paletteOf(spec)
  const on = (id: UpgradeId) => spec.upgrades.includes(id)

  return (
    <group>
      {/* steering wheel, in front of the seat */}
      <group position={[0, 1.25, 2.15]} rotation={[-0.35, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.44, 0.052, 20, 64]} />
          <PartMaterial active={on('steering')} color="#1d1d21" roughness={0.9} bump={textures.grain} />
        </mesh>
        {on('steering') && <Stitch points={circle(0.44)} color={palette.stitch} />}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.08, 32]} />
          <PartMaterial active={on('steering')} color="#2a2a2f" />
        </mesh>
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} rotation={[0, 0, a]} position={[Math.cos(a + Math.PI / 2) * 0.22, Math.sin(a + Math.PI / 2) * 0.22, 0]}>
            <boxGeometry args={[0.08, 0.32, 0.04]} />
            <PartMaterial active={on('steering')} color="#2a2a2f" />
          </mesh>
        ))}
      </group>

      {/* floor mat */}
      <RoundedBox args={[1.7, 0.03, 3]} radius={0.012} smoothness={3} position={[0, -0.02, 1.15]}>
        <PartMaterial active={on('mats')} color="#26262b" roughness={0.8} bump={textures.mat} />
      </RoundedBox>
      {on('mats') && <Stitch points={outline(1.62, 2.92, 'xz', 0.005, [0, -0.02, 1.15])} color={palette.stitch} />}

      {/* roof lining */}
      <RoundedBox args={[2.5, 0.07, 3.4]} radius={0.03} smoothness={3} position={[0, 3.15, 0.5]}>
        <PartMaterial active={on('roof')} color="#3a3a40" roughness={0.95} bump={textures.grain} />
      </RoundedBox>
      {on('roof') && <Stitch points={outline(2.3, 3.2, 'xz', 3.108, [0, 0, 0.5])} color={palette.stitch} />}

      {/* door pad */}
      <RoundedBox args={[0.12, 1.3, 2]} radius={0.05} smoothness={3} position={[-1.5, 1.05, 0.3]}>
        <PartMaterial active={on('door')} color={palette.main} roughness={0.5} bump={textures.grain} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.14, 0.95]} radius={0.06} smoothness={3} position={[-1.35, 1.0, 0.5]}>
        <PartMaterial active={on('door')} color={palette.bolster} roughness={0.5} />
      </RoundedBox>
      {on('door') && <Stitch points={outline(1.9, 1.1, 'xy', 0).map(([x, y]) => [-1.435, y + 1.05, x + 0.3] as [number, number, number])} color={palette.stitch} />}
    </group>
  )
}

export function SeatModel({ spec }: { spec: Spec }) {
  const vehicle = vehicleOf(spec)
  const palette = paletteOf(spec)
  return (
    <group position={[0, -0.9, 0]}>
      <group scale={vehicle.scale}>
        {GLB_URL ? <GlbSeat url={GLB_URL} palette={palette} /> : <Seat spec={spec} />}
      </group>
      <Upgrades spec={spec} />
    </group>
  )
}
