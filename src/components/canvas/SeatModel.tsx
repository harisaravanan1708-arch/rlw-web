import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { FINISHES, type FinishId } from '../../lib/brand'
import { damp } from '../../lib/motion'

/** Live values the scene rig writes every frame; the model reads them without React re-renders. */
export interface SceneSignals {
  /** 0 → assembled, 1 → fully exploded layers. */
  explode: number
  /** Ambient strip intensities, 0…1+. */
  copper: number
  emerald: number
}

interface SeatModelProps {
  finish: FinishId
  signals: RefObject<SceneSignals>
}

/** Closed rounded-rectangle curve in the XY plane — used for copper stitch piping. */
function roundedRectCurve(w: number, h: number, r: number, segments = 10) {
  const pts: THREE.Vector3[] = []
  const hw = w / 2 - r
  const hh = h / 2 - r
  const corners: [number, number, number][] = [
    [hw, hh, 0],
    [-hw, hh, Math.PI / 2],
    [-hw, -hh, Math.PI],
    [hw, -hh, (3 * Math.PI) / 2],
  ]
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= segments; i++) {
      const a = start + (i / segments) * (Math.PI / 2)
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0))
    }
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal')
}

const RIB_X = [-0.36, -0.18, 0, 0.18, 0.36]

export function SeatModel({ finish, signals }: SeatModelProps) {
  const seat = useRef<THREE.Group>(null)
  const layerDamper = useRef<THREE.Mesh>(null)
  const layerFoam = useRef<THREE.Mesh>(null)
  const layerMat = useRef<THREE.Group>(null)
  const copperLight = useRef<THREE.PointLight>(null)
  const emeraldLight = useRef<THREE.PointLight>(null)

  const mats = useMemo(() => {
    const f = FINISHES[finish]
    return {
      leather: new THREE.MeshPhysicalMaterial({
        color: f.leather,
        roughness: f.roughness,
        sheen: 1,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(f.sheen),
        clearcoat: 0.25,
        clearcoatRoughness: 0.55,
      }),
      insert: new THREE.MeshPhysicalMaterial({
        color: f.insert,
        roughness: f.roughness + 0.08,
        sheen: 1,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color(f.sheen),
      }),
      stitch: new THREE.MeshStandardMaterial({
        color: f.stitch,
        metalness: 0.85,
        roughness: 0.28,
        emissive: new THREE.Color(f.stitch),
        emissiveIntensity: 0.35,
      }),
      chrome: new THREE.MeshStandardMaterial({ color: '#c9c9cf', metalness: 1, roughness: 0.16 }),
      carbon: new THREE.MeshStandardMaterial({ color: '#16161a', metalness: 0.45, roughness: 0.5 }),
      floor: new THREE.MeshStandardMaterial({ color: '#0c0c0f', metalness: 0.2, roughness: 0.85 }),
      damper: new THREE.MeshStandardMaterial({ color: '#202024', metalness: 0.35, roughness: 0.55 }),
      foam: new THREE.MeshStandardMaterial({ color: '#123D32', roughness: 0.95 }),
      matBase: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.6 }),
      matTile: new THREE.MeshPhysicalMaterial({ color: '#24170f', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.4 }),
      glowCopper: new THREE.MeshBasicMaterial({ color: '#B87948', toneMapped: false }),
      glowEmerald: new THREE.MeshBasicMaterial({ color: '#1F6E5A', toneMapped: false }),
    }
    // Materials are created once; finish changes are lerped in useFrame below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const targets = useMemo(() => {
    const f = FINISHES[finish]
    return {
      leather: new THREE.Color(f.leather),
      insert: new THREE.Color(f.insert),
      sheen: new THREE.Color(f.sheen),
      stitch: new THREE.Color(f.stitch),
      roughness: f.roughness,
    }
  }, [finish])

  const geos = useMemo(() => {
    const backPiping = new THREE.TubeGeometry(roundedRectCurve(0.98, 1.3, 0.14), 220, 0.011, 8, true)
    const cushionPiping = new THREE.TubeGeometry(roundedRectCurve(0.94, 1.06, 0.12), 200, 0.011, 8, true)
    const headPiping = new THREE.TubeGeometry(roundedRectCurve(0.62, 0.3, 0.1), 120, 0.008, 6, true)
    const matPiping = new THREE.TubeGeometry(roundedRectCurve(2.35, 2.35, 0.18), 240, 0.012, 6, true)
    const rib = new THREE.CapsuleGeometry(0.075, 1.0, 8, 16)
    const backRib = new THREE.CapsuleGeometry(0.075, 1.05, 8, 16)
    const tile = new THREE.BoxGeometry(0.105, 0.014, 0.105)
    return { backPiping, cushionPiping, headPiping, matPiping, rib, backRib, tile }
  }, [])
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos])

  // 7D floor-mat diamond tiles (instanced).
  const tiles = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const mesh = tiles.current
    if (!mesh) return
    const m = new THREE.Object3D()
    let i = 0
    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        m.position.set(x * 0.165, 0, z * 0.165)
        m.rotation.set(0, Math.PI / 4, 0)
        m.updateMatrix()
        mesh.setMatrixAt(i++, m.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  useFrame((_, dt) => {
    const k = damp(3.2, dt)
    mats.leather.color.lerp(targets.leather, k)
    mats.leather.sheenColor.lerp(targets.sheen, k)
    mats.leather.roughness += (targets.roughness - mats.leather.roughness) * k
    mats.insert.color.lerp(targets.insert, k)
    mats.insert.sheenColor.lerp(targets.sheen, k)
    mats.insert.roughness += (targets.roughness + 0.08 - mats.insert.roughness) * k
    mats.stitch.color.lerp(targets.stitch, k)
    mats.stitch.emissive.lerp(targets.stitch, k)

    const s = signals.current
    if (!s) return
    const e = s.explode
    if (seat.current) seat.current.position.y = e * 0.75
    if (layerMat.current) layerMat.current.position.y = 0.095 + e * 0.42
    if (layerFoam.current) layerFoam.current.position.y = 0.055 + e * 0.2
    if (layerDamper.current) layerDamper.current.position.y = 0.02

    mats.glowCopper.color.setRGB(0.72, 0.47, 0.28).multiplyScalar(0.25 + s.copper * 3.2)
    mats.glowEmerald.color.setRGB(0.12, 0.43, 0.35).multiplyScalar(0.25 + s.emerald * 3.6)
    if (copperLight.current) copperLight.current.intensity = s.copper * 6
    if (emeraldLight.current) emeraldLight.current.intensity = s.emerald * 6
  })

  return (
    <group>
      {/* ---------- Studio floor ---------- */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.001} receiveShadow material={mats.floor}>
        <circleGeometry args={[3.4, 96]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
        <ringGeometry args={[3.0, 3.015, 160]} />
        <meshBasicMaterial color="#B87948" transparent opacity={0.45} />
      </mesh>

      {/* ---------- Layered flooring (damping → foam → 7D mat) ---------- */}
      <mesh ref={layerDamper} material={mats.damper} position-y={0.02}>
        <boxGeometry args={[2.4, 0.03, 2.4]} />
      </mesh>
      <mesh ref={layerFoam} material={mats.foam} position-y={0.055}>
        <boxGeometry args={[2.36, 0.035, 2.36]} />
      </mesh>
      <group ref={layerMat} position-y={0.095}>
        <mesh material={mats.matBase}>
          <boxGeometry args={[2.4, 0.03, 2.4]} />
        </mesh>
        <instancedMesh ref={tiles} args={[geos.tile, mats.matTile, 169]} position-y={0.02} />
        <mesh geometry={geos.matPiping} material={mats.stitch} rotation-x={-Math.PI / 2} position-y={0.018} />
      </group>

      {/* ---------- Seat assembly ---------- */}
      <group ref={seat}>
        {/* rails + pedestal */}
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} material={mats.chrome} position={[x, 0.15, 0]} castShadow>
            <boxGeometry args={[0.07, 0.04, 1.35]} />
          </mesh>
        ))}
        <RoundedBox args={[0.92, 0.18, 0.9]} radius={0.05} position={[0, 0.25, 0]} material={mats.carbon} castShadow />

        {/* cushion */}
        <group position={[0, 0.46, 0.02]}>
          <RoundedBox args={[1.22, 0.2, 1.24]} radius={0.08} smoothness={5} material={mats.leather} castShadow />
          {RIB_X.map((x) => (
            <mesh
              key={x}
              geometry={geos.rib}
              material={mats.insert}
              position={[x, 0.11, -0.02]}
              rotation-x={Math.PI / 2}
              scale={[1, 1, 0.55]}
              castShadow
            />
          ))}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.24, 0.32, 1.24]}
              radius={0.1}
              smoothness={5}
              position={[side * 0.6, 0.09, 0]}
              rotation-z={side * -0.16}
              material={mats.leather}
              castShadow
            />
          ))}
          <mesh material={mats.leather} position={[0, 0.08, 0.6]} rotation-z={Math.PI / 2} castShadow>
            <capsuleGeometry args={[0.1, 0.92, 8, 16]} />
          </mesh>
          <mesh geometry={geos.cushionPiping} material={mats.stitch} rotation-x={-Math.PI / 2} position={[0, 0.125, -0.02]} />
        </group>

        {/* backrest */}
        <group position={[0, 0.52, -0.58]} rotation-x={-0.2}>
          <RoundedBox args={[1.36, 1.74, 0.16]} radius={0.07} position={[0, 0.85, -0.08]} material={mats.carbon} castShadow />
          <RoundedBox args={[1.28, 1.66, 0.22]} radius={0.1} smoothness={5} position={[0, 0.85, 0.02]} material={mats.leather} castShadow />
          {RIB_X.map((x) => (
            <mesh key={x} geometry={geos.backRib} material={mats.insert} position={[x, 0.8, 0.13]} scale={[1, 1, 0.55]} castShadow />
          ))}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.26, 1.42, 0.42]}
              radius={0.11}
              smoothness={5}
              position={[side * 0.66, 0.78, 0.1]}
              rotation-y={side * -0.38}
              material={mats.leather}
              castShadow
            />
          ))}
          <mesh geometry={geos.backPiping} material={mats.stitch} position={[0, 0.8, 0.155]} />

          {/* headrest */}
          {[-0.18, 0.18].map((x) => (
            <mesh key={x} material={mats.chrome} position={[x, 1.8, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.24, 16]} />
            </mesh>
          ))}
          <RoundedBox args={[0.76, 0.42, 0.26]} radius={0.12} smoothness={5} position={[0, 2.04, 0.02]} material={mats.leather} castShadow />
          <mesh geometry={geos.headPiping} material={mats.stitch} position={[0, 2.04, 0.152]} />
          <mesh material={mats.stitch} position={[0, 2.04, 0.155]}>
            <torusGeometry args={[0.055, 0.008, 12, 48]} />
          </mesh>
        </group>
      </group>

      {/* ---------- Cockpit trim: door panel + console with ambient strips ---------- */}
      <group position={[-1.32, 0, 0]}>
        <RoundedBox args={[0.1, 1.2, 2.1]} radius={0.04} position={[0, 0.95, 0]} material={mats.carbon} />
        <RoundedBox args={[0.06, 0.5, 1.6]} radius={0.04} position={[0.05, 1.0, 0]} material={mats.leather} />
        <mesh material={mats.glowCopper} position={[0.08, 1.33, 0]}>
          <boxGeometry args={[0.015, 0.015, 1.9]} />
        </mesh>
        <mesh material={mats.glowEmerald} position={[0.08, 0.42, 0]}>
          <boxGeometry args={[0.015, 0.015, 1.9]} />
        </mesh>
        <pointLight ref={copperLight} color="#d9894f" position={[0.5, 1.3, 0]} intensity={0} distance={3} decay={2} />
      </group>
      <group position={[1.08, 0, 0.1]}>
        <RoundedBox args={[0.44, 0.5, 1.5]} radius={0.06} position={[0, 0.25, 0]} material={mats.carbon} />
        <RoundedBox args={[0.38, 0.06, 1.3]} radius={0.025} position={[0, 0.52, 0]} material={mats.leather} />
        <mesh material={mats.glowEmerald} position={[-0.225, 0.42, 0]}>
          <boxGeometry args={[0.012, 0.012, 1.46]} />
        </mesh>
        <mesh material={mats.glowCopper} position={[0.225, 0.42, 0]}>
          <boxGeometry args={[0.012, 0.012, 1.46]} />
        </mesh>
        <pointLight ref={emeraldLight} color="#2fa184" position={[-0.4, 0.6, 0]} intensity={0} distance={3} decay={2} />
      </group>
    </group>
  )
}
