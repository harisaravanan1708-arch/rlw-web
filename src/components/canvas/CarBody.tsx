import { useEffect, useMemo, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { BODY_PROFILE, GLASS_PROFILE, WHEELS, ARCH_R, BODY_HALF_W, GLASS_HALF_W } from './carProfile'
import type { CabinSignals } from './CabinModel'

/*
 * Stylised red sports-sedan shell built around the cabin (car faces −Z).
 * Profiles are extruded across the width, so the silhouette is shared with the SVG fallback.
 * `signals.reveal` (0 → 1) fades the shell from showroom exterior to a ghosted cut-away.
 */

const RED = '#C8102E'

/** Extrude a side profile given in world (z, y) across ±halfW; `warp(y)` scales the width per height. */
function extrudeProfile(points: [number, number][], halfW: number, bevel: number, warp: (y: number) => number = () => 1) {
  const shape = new THREE.Shape()
  // Shape x = −z so that, after rotating the mesh +90° about Y, shape x maps to world +z.
  points.forEach(([z, y], i) => (i === 0 ? shape.moveTo(-z, y) : shape.lineTo(-z, y)))
  shape.closePath()
  const depth = Math.max(0.01, halfW * 2 - bevel * 2)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 8,
    curveSegments: 12,
  })
  geo.translate(0, 0, -depth / 2)
  // Local z becomes world x after the mesh rotation: scale it per height for shoulder / tumblehome.
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * warp(pos.getY(i)))
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

function makeMaterials() {
  return {
    paint: new THREE.MeshPhysicalMaterial({
      color: RED,
      metalness: 0.65,
      roughness: 0.36,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 0.85,
      side: THREE.DoubleSide,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#1b2533',
      metalness: 0.2,
      roughness: 0.04,
      transparent: true,
      opacity: 0.42,
      envMapIntensity: 1.6,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    gloss: new THREE.MeshPhysicalMaterial({ color: '#0b0c0f', metalness: 0.4, roughness: 0.18, clearcoat: 1 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#e5e7eb', metalness: 1, roughness: 0.12 }),
    tyre: new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.82 }),
    rim: new THREE.MeshStandardMaterial({ color: '#b9bec7', metalness: 0.95, roughness: 0.22 }),
    caliper: new THREE.MeshStandardMaterial({ color: '#B87948', metalness: 0.5, roughness: 0.35 }),
    halo: new THREE.MeshBasicMaterial({ color: '#eef6ff', toneMapped: false }),
    tail: new THREE.MeshBasicMaterial({ color: '#ff1f3d', toneMapped: false }),
  }
}
type Mats = ReturnType<typeof makeMaterials>
/** Materials that fade out for the cut-away, with their resting (exterior) opacity. */
const FADE: [keyof Mats, number, number][] = [
  // key, exterior opacity, cut-away opacity
  ['paint', 1, 0.1],
  ['glass', 0.42, 0],
  ['gloss', 1, 0.08],
  ['chrome', 1, 0.1],
  ['tyre', 1, 0.18],
  ['rim', 1, 0.18],
  ['caliper', 1, 0.2],
  ['halo', 1, 0.15],
  ['tail', 1, 0.15],
]

function Wheel({ z, side, m }: { z: number; side: 1 | -1; m: Mats }) {
  const spokes = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), [])
  return (
    <group position={[side * (BODY_HALF_W - 0.14), WHEELS.y, z]} rotation-z={Math.PI / 2}>
      <mesh material={m.tyre}>
        <cylinderGeometry args={[0.56, 0.56, 0.34, 48]} />
      </mesh>
      {/* rim face on the outer side */}
      <group position-y={-side * 0.172}>
        <mesh material={m.rim}>
          <cylinderGeometry args={[0.4, 0.4, 0.02, 48]} />
        </mesh>
        <mesh material={m.gloss} position-y={-side * 0.006}>
          <cylinderGeometry args={[0.34, 0.34, 0.02, 40]} />
        </mesh>
        {spokes.map((a) => (
          <mesh key={a} material={m.rim} position={[Math.cos(a) * 0.19, -side * 0.018, Math.sin(a) * 0.19]} rotation-y={-a}>
            <boxGeometry args={[0.34, 0.025, 0.045]} />
          </mesh>
        ))}
        <mesh material={m.chrome} position-y={-side * 0.03}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 24]} />
        </mesh>
      </group>
      {/* brake caliper peeking behind the spokes */}
      <mesh material={m.caliper} position={[0.2, -side * 0.1, -0.12]} rotation-y={0.5}>
        <boxGeometry args={[0.16, 0.08, 0.2]} />
      </mesh>
    </group>
  )
}

export function CarBody({ signals }: { signals: RefObject<CabinSignals> }) {
  const m = useMemo(makeMaterials, [])
  const geos = useMemo(
    () => ({
      body: extrudeProfile(BODY_PROFILE, BODY_HALF_W, 0.16),
      // tumblehome: glass narrows toward the roof
      glass: extrudeProfile(GLASS_PROFILE, GLASS_HALF_W, 0.1, (y) => 1 - 0.16 * Math.max(0, (y - 1.05) / 1.1)),
    }),
    [],
  )
  useEffect(
    () => () => {
      for (const mat of Object.values(m)) mat.dispose()
      geos.body.dispose()
      geos.glass.dispose()
    },
    [m, geos],
  )

  useFrame(() => {
    const r = signals.current?.reveal ?? 0
    for (const [key, ext, cut] of FADE) {
      const mat = m[key]
      const o = ext + (cut - ext) * r
      const transparent = key === 'glass' || o < 0.995
      if (mat.transparent !== transparent) {
        mat.transparent = transparent
        mat.needsUpdate = true
      }
      mat.opacity = o
      mat.depthWrite = key !== 'glass' && o > 0.6
      mat.visible = o > 0.02
    }
  })

  const front = WHEELS.front
  const rear = WHEELS.rear
  return (
    <group>
      <mesh geometry={geos.body} material={m.paint} rotation-y={Math.PI / 2} castShadow />
      <mesh geometry={geos.glass} material={m.glass} rotation-y={Math.PI / 2} />

      {/* chrome window line + side mirrors */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh material={m.chrome} position={[s * (GLASS_HALF_W + 0.02), 1.13, 0.3]}>
            <boxGeometry args={[0.02, 0.025, 3.9]} />
          </mesh>
          <RoundedBox args={[0.26, 0.15, 0.26]} radius={0.06} position={[s * (BODY_HALF_W + 0.04), 1.22, -1.55]} material={m.paint} />
          <mesh material={m.gloss} position={[s * (BODY_HALF_W - 0.06), 1.18, -1.5]}>
            <boxGeometry args={[0.16, 0.05, 0.12]} />
          </mesh>
        </group>
      ))}

      {/* twin-kidney style grille */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.24, 0.5, -4.23]} rotation-x={-0.32}>
          <RoundedBox args={[0.4, 0.42, 0.06]} radius={0.07} material={m.chrome} />
          <RoundedBox args={[0.33, 0.35, 0.07]} radius={0.05} material={m.gloss} />
          {[-0.1, -0.03, 0.04, 0.11].map((x) => (
            <mesh key={x} material={m.chrome} position={[x, 0, 0.04]}>
              <boxGeometry args={[0.014, 0.3, 0.01]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* headlights with twin halo rings */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.82, 0.62, -4.02]} rotation-x={-0.5} rotation-y={s * 0.32}>
          <RoundedBox args={[0.62, 0.2, 0.08]} radius={0.05} material={m.gloss} />
          {[-0.13, 0.13].map((x) => (
            <mesh key={x} material={m.halo} position={[x, 0, 0.045]}>
              <torusGeometry args={[0.07, 0.011, 8, 40]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* lower intake */}
      <RoundedBox args={[1.5, 0.16, 0.1]} radius={0.05} position={[0, 0.12, -4.22]} material={m.gloss} />

      {/* tail lights */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.82, 0.86, 3.47]}>
          <RoundedBox args={[0.6, 0.12, 0.06]} radius={0.04} material={m.gloss} />
          <mesh material={m.tail} position-z={0.035}>
            <boxGeometry args={[0.52, 0.03, 0.01]} />
          </mesh>
          <mesh material={m.tail} position={[s * 0.24, -0.05, 0.035]}>
            <boxGeometry args={[0.03, 0.1, 0.01]} />
          </mesh>
        </group>
      ))}

      {/* wheels */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Wheel z={front} side={s} m={m} />
          <Wheel z={rear} side={s} m={m} />
        </group>
      ))}
      {/* arch liners so the wheel wells read dark */}
      {([-1, 1] as const).flatMap((s) =>
        [front, rear].map((z) => (
          <mesh key={`${s}${z}`} material={m.gloss} position={[s * (BODY_HALF_W - 0.3), WHEELS.y, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[ARCH_R - 0.02, ARCH_R - 0.02, 0.04, 40, 1, true, 0, Math.PI]} />
          </mesh>
        )),
      )}
    </group>
  )
}
