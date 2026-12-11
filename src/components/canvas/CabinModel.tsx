import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { FINISHES, type FinishId, type ZoneId } from '../../lib/brand'
import { damp } from '../../lib/motion'

/*
 * Stylised luxury cabin cutaway. Car faces -Z, driver sits on the right (+X, RHD).
 * The right-hand doors are cut down to show their layer stack; the roof liner is seen from below.
 * Every assembly is a "part" with its own material set, so it can be highlighted and exploded alone.
 */

export type PartId = 'roof' | 'pillars' | 'seats' | 'floor' | 'doors' | 'cockpit' | 'console'
export const PART_IDS: PartId[] = ['roof', 'pillars', 'seats', 'floor', 'doors', 'cockpit', 'console']

export const ZONE_PARTS: Record<ZoneId, PartId[]> = {
  roof: ['roof'],
  pillars: ['pillars'],
  'seats-floor': ['seats', 'floor'],
  doors: ['doors'],
  'full-cabin': ['seats', 'floor', 'console'],
  cockpit: ['cockpit'],
}

/** World-space anchor per zone, used for the rim light and the explorer pin. */
export const ZONE_ANCHOR: Record<ZoneId, [number, number, number]> = {
  roof: [0, 1.95, 0.1],
  pillars: [-1.0, 1.55, 0.3],
  'seats-floor': [0.55, 0.75, -0.1],
  doors: [1.35, 0.5, -0.45],
  'full-cabin': [0, 0.7, 0.3],
  cockpit: [0.55, 1.05, -1.0],
}

export interface CabinSignals {
  /** 0…1 focus weight per part (lerped by the rig). */
  weights: Record<PartId, number>
}

export const emptyWeights = (): Record<PartId, number> =>
  Object.fromEntries(PART_IDS.map((p) => [p, 0])) as Record<PartId, number>

const COPPER = new THREE.Color('#B87948')

function makePartMats(finish: FinishId) {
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
    fabric: new THREE.MeshPhysicalMaterial({
      color: '#2f2a26',
      roughness: 0.95,
      sheen: 1,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#8a8079'),
    }),
    carbon: new THREE.MeshStandardMaterial({ color: '#161619', metalness: 0.45, roughness: 0.5 }),
    /** Translucent "cut-away" body panels on the camera side. */
    ghost: new THREE.MeshPhysicalMaterial({
      color: '#2a2b30',
      metalness: 0.2,
      roughness: 0.25,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    chrome: new THREE.MeshStandardMaterial({ color: '#c9c9cf', metalness: 1, roughness: 0.16 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.75 }),
    damper: new THREE.MeshStandardMaterial({ color: '#5b5d63', metalness: 0.8, roughness: 0.38 }),
    foam: new THREE.MeshStandardMaterial({ color: '#123D32', roughness: 0.95 }),
    mat: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.6 }),
    tile: new THREE.MeshPhysicalMaterial({ color: '#24170f', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.4 }),
  }
}
type PartMats = ReturnType<typeof makePartMats>
const HIGHLIGHT_KEYS: (keyof PartMats)[] = ['leather', 'insert', 'fabric', 'carbon', 'ghost', 'damper', 'foam', 'mat', 'tile']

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

function makeGeos() {
  return {
    backPiping: new THREE.TubeGeometry(roundedRectCurve(0.98, 1.3, 0.14), 160, 0.013, 6, true),
    cushionPiping: new THREE.TubeGeometry(roundedRectCurve(0.94, 1.06, 0.12), 160, 0.013, 6, true),
    headPiping: new THREE.TubeGeometry(roundedRectCurve(0.62, 0.3, 0.1), 90, 0.01, 6, true),
    matPiping: new THREE.TubeGeometry(roundedRectCurve(2.12, 2.88, 0.14), 220, 0.01, 6, true),
    rib: new THREE.CapsuleGeometry(0.075, 1.0, 6, 12),
    backRib: new THREE.CapsuleGeometry(0.075, 1.05, 6, 12),
    benchRib: new THREE.CapsuleGeometry(0.042, 0.42, 4, 10),
    benchBackRib: new THREE.CapsuleGeometry(0.042, 0.48, 4, 10),
    tile: new THREE.BoxGeometry(0.1, 0.012, 0.1),
  }
}
type Geos = ReturnType<typeof makeGeos>

interface Ctx {
  mats: Record<PartId, PartMats>
  geos: Geos
  signals: RefObject<CabinSignals>
  glow: { copper: THREE.MeshBasicMaterial; emerald: THREE.MeshBasicMaterial; screen: THREE.MeshBasicMaterial; dome: THREE.MeshBasicMaterial }
}
const CabinCtx = createContext<Ctx | null>(null)
const useCabin = () => {
  const c = useContext(CabinCtx)
  if (!c) throw new Error('CabinCtx missing')
  return c
}

/** Group whose offset = explode vector × focus weight of its part. */
function Part({ id, explode = [0, 0, 0], children }: { id: PartId; explode?: [number, number, number]; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const { signals } = useCabin()
  useFrame(() => {
    const w = signals.current?.weights[id] ?? 0
    ref.current?.position.set(explode[0] * w, explode[1] * w, explode[2] * w)
  })
  return <group ref={ref}>{children}</group>
}

/** Capsule spanning two points. */
function Beam({ from, to, radius, material }: { from: [number, number, number]; to: [number, number, number]; radius: number; material: THREE.Material }) {
  const { geo, pos, quat } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    return {
      geo: new THREE.CapsuleGeometry(radius, Math.max(0.001, len - radius * 2), 4, 10),
      pos: a.clone().add(b).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  return <mesh geometry={geo} material={material} position={pos} quaternion={quat} castShadow />
}

const RIB_X = [-0.36, -0.18, 0, 0.18, 0.36]

/* ------------------------------------------------------------------ */
/* Seats                                                               */
/* ------------------------------------------------------------------ */
function BucketSeat({ position }: { position: [number, number, number] }) {
  const { mats, geos } = useCabin()
  const m = mats.seats
  return (
    <group position={position} rotation-y={Math.PI} scale={0.55}>
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} material={m.chrome} position={[x, 0.15, 0]}>
          <boxGeometry args={[0.07, 0.04, 1.35]} />
        </mesh>
      ))}
      <RoundedBox args={[0.92, 0.18, 0.9]} radius={0.05} position={[0, 0.25, 0]} material={m.carbon} />
      <group position={[0, 0.46, 0.02]}>
        <RoundedBox args={[1.22, 0.2, 1.24]} radius={0.08} smoothness={4} material={m.leather} castShadow />
        {RIB_X.map((x) => (
          <mesh key={x} geometry={geos.rib} material={m.insert} position={[x, 0.11, -0.02]} rotation-x={Math.PI / 2} scale={[1, 1, 0.55]} />
        ))}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.24, 0.32, 1.24]} radius={0.1} smoothness={4} position={[s * 0.6, 0.09, 0]} rotation-z={s * -0.16} material={m.leather} castShadow />
        ))}
        <mesh material={m.leather} position={[0, 0.08, 0.6]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.1, 0.92, 6, 12]} />
        </mesh>
        <mesh geometry={geos.cushionPiping} material={m.stitch} rotation-x={-Math.PI / 2} position={[0, 0.125, -0.02]} />
      </group>
      <group position={[0, 0.52, -0.58]} rotation-x={-0.2}>
        <RoundedBox args={[1.36, 1.74, 0.16]} radius={0.07} position={[0, 0.85, -0.08]} material={m.carbon} />
        <RoundedBox args={[1.28, 1.66, 0.22]} radius={0.1} smoothness={4} position={[0, 0.85, 0.02]} material={m.leather} castShadow />
        {RIB_X.map((x) => (
          <mesh key={x} geometry={geos.backRib} material={m.insert} position={[x, 0.8, 0.13]} scale={[1, 1, 0.55]} />
        ))}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.26, 1.42, 0.42]} radius={0.11} smoothness={4} position={[s * 0.66, 0.78, 0.1]} rotation-y={s * -0.38} material={m.leather} castShadow />
        ))}
        <mesh geometry={geos.backPiping} material={m.stitch} position={[0, 0.8, 0.155]} />
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} material={m.chrome} position={[x, 1.8, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.24, 12]} />
          </mesh>
        ))}
        <RoundedBox args={[0.76, 0.42, 0.26]} radius={0.12} smoothness={4} position={[0, 2.04, 0.02]} material={m.leather} castShadow />
        <mesh geometry={geos.headPiping} material={m.stitch} position={[0, 2.04, 0.152]} />
      </group>
    </group>
  )
}

function RearBench() {
  const { mats, geos } = useCabin()
  const m = mats.seats
  const ribs = [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]
  return (
    <group position={[0, 0, 1.02]}>
      <RoundedBox args={[1.76, 0.22, 0.58]} radius={0.04} position={[0, 0.13, 0]} material={m.carbon} />
      <RoundedBox args={[1.78, 0.16, 0.62]} radius={0.06} smoothness={4} position={[0, 0.32, 0]} material={m.leather} castShadow />
      {ribs.map((x) => (
        <mesh key={x} geometry={geos.benchRib} material={m.insert} position={[x, 0.41, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.55]} />
      ))}
      <group position={[0, 0.76, 0.34]} rotation-x={0.18}>
        <RoundedBox args={[1.78, 0.78, 0.16]} radius={0.06} smoothness={4} material={m.leather} castShadow />
        {ribs.map((x) => (
          <mesh key={x} geometry={geos.benchBackRib} material={m.insert} position={[x, -0.02, -0.08]} scale={[1, 1, 0.55]} />
        ))}
        {[-0.58, 0, 0.58].map((x) => (
          <RoundedBox key={x} args={[0.32, 0.17, 0.11]} radius={0.05} position={[x, 0.52, 0]} material={m.leather} />
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Floor pan — damper / foam / 7D mat                                  */
/* ------------------------------------------------------------------ */
function FloorLayers() {
  const { mats, geos } = useCabin()
  const m = mats.floor
  const tiles = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const mesh = tiles.current
    if (!mesh) return
    const o = new THREE.Object3D()
    let i = 0
    for (let x = 0; x < 12; x++) {
      for (let z = 0; z < 17; z++) {
        o.position.set((x - 5.5) * 0.17, 0, (z - 8) * 0.17)
        o.rotation.set(0, Math.PI / 4, 0)
        o.updateMatrix()
        mesh.setMatrixAt(i++, o.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])
  const zc = 0.16
  return (
    <>
      <mesh material={m.carbon} position={[0, -0.03, zc]} receiveShadow>
        <boxGeometry args={[2.3, 0.04, 3.1]} />
      </mesh>
      <Part id="floor" explode={[0, -0.32, 0]}>
        <mesh material={m.damper} position={[0, 0.012, zc]}>
          <boxGeometry args={[2.18, 0.02, 2.94]} />
        </mesh>
      </Part>
      <Part id="floor" explode={[0, -0.16, 0]}>
        <mesh material={m.foam} position={[0, 0.036, zc]}>
          <boxGeometry args={[2.16, 0.024, 2.92]} />
        </mesh>
      </Part>
      <Part id="floor" explode={[0, 0.02, 0]}>
        <group position={[0, 0.06, zc]}>
          <mesh material={m.mat} receiveShadow>
            <boxGeometry args={[2.18, 0.02, 2.94]} />
          </mesh>
          <instancedMesh ref={tiles} args={[geos.tile, m.tile, 204]} position-y={0.014} />
          <mesh geometry={geos.matPiping} material={m.stitch} rotation-x={-Math.PI / 2} position-y={0.012} />
        </group>
      </Part>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Doors — left: finished trim; right: cut-away damping stack           */
/* ------------------------------------------------------------------ */
const DOORS: { z: number; len: number }[] = [
  { z: -0.5, len: 1.28 },
  { z: 0.88, len: 1.22 },
]

function Doors() {
  const { mats, glow } = useCabin()
  const m = mats.doors
  return (
    <>
      {/* Left side: full-height finished door cards */}
      <Part id="doors" explode={[-0.18, 0, 0]}>
        {DOORS.map(({ z, len }) => (
          <group key={z} position={[-1.13, 0, z]}>
            <RoundedBox args={[0.07, 1.0, len]} radius={0.03} position={[0, 0.62, 0]} material={m.carbon} />
            <RoundedBox args={[0.04, 0.36, len * 0.74]} radius={0.015} position={[0.05, 0.8, 0]} material={m.leather} />
            <RoundedBox args={[0.11, 0.05, len * 0.5]} radius={0.02} position={[0.07, 0.58, 0]} material={m.leather} />
            <mesh material={glow.copper} position={[0.045, 1.04, 0]}>
              <boxGeometry args={[0.01, 0.01, len * 0.88]} />
            </mesh>
          </group>
        ))}
      </Part>
      {/* Right side: layered cut-away (pad → foam → butyl damper → shell) */}
      {DOORS.map(({ z, len }) => (
        <group key={z} position={[1.1, 0, z]}>
          <Part id="doors" explode={[0, 0, 0]}>
            <RoundedBox args={[0.03, 0.5, len * 0.9]} radius={0.012} position={[-0.02, 0.4, 0]} material={m.leather} />
            <mesh material={m.stitch} position={[-0.037, 0.4, 0]}>
              <boxGeometry args={[0.004, 0.006, len * 0.82]} />
            </mesh>
          </Part>
          <Part id="doors" explode={[0.2, 0, 0]}>
            <mesh material={m.foam} position={[0.01, 0.4, 0]}>
              <boxGeometry args={[0.02, 0.54, len * 0.94]} />
            </mesh>
          </Part>
          <Part id="doors" explode={[0.4, 0, 0]}>
            <mesh material={m.damper} position={[0.035, 0.4, 0]}>
              <boxGeometry args={[0.014, 0.56, len * 0.96]} />
            </mesh>
            {[-0.3, -0.1, 0.1, 0.3].map((dz) => (
              <mesh key={dz} material={m.carbon} position={[0.044, 0.4, dz * len]}>
                <boxGeometry args={[0.004, 0.52, 0.008]} />
              </mesh>
            ))}
          </Part>
          <Part id="doors" explode={[0.62, 0, 0]}>
            <RoundedBox args={[0.05, 0.6, len]} radius={0.02} position={[0.075, 0.4, 0]} material={m.ghost} />
            <mesh material={glow.copper} position={[0.075, 0.705, 0]}>
              <boxGeometry args={[0.052, 0.006, len]} />
            </mesh>
          </Part>
        </group>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Pillars & roof beading                                              */
/* ------------------------------------------------------------------ */
function PillarSide({ s }: { s: 1 | -1 }) {
  const { mats } = useCabin()
  const m = mats.pillars
  // Camera-side pillars are ghosted so they never wall off the cabin.
  const skin = s === 1 ? m.ghost : m.fabric
  return (
    <Part id="pillars" explode={[s * 0.22, 0.04, 0]}>
      <Beam from={[s * 1.07, 1.12, -1.15]} to={[s * 0.93, 1.96, -0.6]} radius={0.028} material={skin} />
      <Beam from={[s * 1.1, 1.12, 0.3]} to={[s * 0.97, 1.96, 0.3]} radius={0.032} material={skin} />
      <Beam from={[s * 1.07, 1.12, 1.56]} to={[s * 0.93, 1.96, 1.18]} radius={0.036} material={skin} />
      {/* roof beading channel */}
      <Beam from={[s * 0.95, 1.985, -0.62]} to={[s * 0.95, 1.985, 1.2]} radius={0.018} material={m.rubber} />
      <Beam from={[s * 0.965, 1.965, -0.6]} to={[s * 0.965, 1.965, 1.18]} radius={0.005} material={m.stitch} />
    </Part>
  )
}

/* ------------------------------------------------------------------ */
/* Roof liner                                                          */
/* ------------------------------------------------------------------ */
function RoofLiner() {
  const { mats, glow } = useCabin()
  const m = mats.roof
  return (
    <Part id="roof" explode={[0, 0.6, 0]}>
      <RoundedBox args={[1.9, 0.03, 1.8]} radius={0.012} position={[0, 1.995, 0.29]} material={m.fabric} />
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <mesh key={x} material={m.stitch} position={[x, 1.97, 0.35]}>
          <boxGeometry args={[0.006, 0.004, 1.5]} />
        </mesh>
      ))}
      <mesh material={glow.dome} position={[0, 1.968, -0.08]}>
        <boxGeometry args={[0.26, 0.012, 0.1]} />
      </mesh>
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.5, 0.025, 0.18]} radius={0.01} position={[s * 0.44, 1.955, -0.5]} rotation-x={0.12} material={m.fabric} />
      ))}
    </Part>
  )
}

/* ------------------------------------------------------------------ */
/* Cockpit — dashboard hood + steering                                 */
/* ------------------------------------------------------------------ */
function Cockpit() {
  const { mats, glow } = useCabin()
  const m = mats.cockpit
  return (
    <>
      <Part id="cockpit" explode={[0, 0.08, -0.25]}>
        <RoundedBox args={[2.2, 0.38, 0.55]} radius={0.06} position={[0, 0.86, -1.42]} material={m.carbon} />
        <RoundedBox args={[2.15, 0.4, 0.18]} radius={0.05} position={[0, 0.52, -1.25]} material={m.carbon} />
        {/* stitched dashboard hood */}
        <RoundedBox args={[2.14, 0.1, 0.6]} radius={0.04} smoothness={4} position={[0, 1.08, -1.38]} material={m.leather} castShadow />
        <mesh material={m.stitch} position={[0, 1.105, -1.085]}>
          <boxGeometry args={[2.0, 0.005, 0.005]} />
        </mesh>
        {/* driver binnacle + gauges */}
        <RoundedBox args={[0.52, 0.14, 0.24]} radius={0.05} position={[0.55, 1.18, -1.22]} material={m.leather} />
        <mesh material={glow.screen} position={[0.55, 1.13, -1.098]} rotation-x={-0.25}>
          <boxGeometry args={[0.42, 0.12, 0.006]} />
        </mesh>
        {/* centre screen */}
        <mesh material={m.carbon} position={[0, 1.22, -1.15]} rotation-x={-0.25}>
          <boxGeometry args={[0.46, 0.27, 0.025]} />
        </mesh>
        <mesh material={glow.screen} position={[0, 1.22, -1.136]} rotation-x={-0.25}>
          <boxGeometry args={[0.42, 0.23, 0.004]} />
        </mesh>
        {/* ambient trim line */}
        <mesh material={glow.emerald} position={[0, 0.74, -1.155]}>
          <boxGeometry args={[2.0, 0.008, 0.008]} />
        </mesh>
        {[-0.85, -0.3, 0.3, 0.85].map((x) => (
          <RoundedBox key={x} args={[0.2, 0.06, 0.02]} radius={0.01} position={[x, 0.95, -1.14]} material={m.chrome} />
        ))}
      </Part>
      {/* steering wheel, pulled toward the driver when focused */}
      <Part id="cockpit" explode={[0, 0.06, 0.28]}>
        <group position={[0.55, 1.0, -0.88]} rotation-x={-0.3}>
          <mesh material={m.leather} castShadow>
            <torusGeometry args={[0.2, 0.032, 16, 64]} />
          </mesh>
          <mesh material={m.stitch} position-z={0.03}>
            <torusGeometry args={[0.2, 0.004, 6, 96]} />
          </mesh>
          <mesh material={m.carbon} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.06, 0.07, 0.07, 24]} />
          </mesh>
          <mesh material={m.carbon} position={[0, -0.02, -0.005]}>
            <boxGeometry args={[0.38, 0.03, 0.02]} />
          </mesh>
          <mesh material={m.carbon} position={[0, -0.11, -0.005]}>
            <boxGeometry args={[0.03, 0.16, 0.02]} />
          </mesh>
          <mesh material={m.chrome} position-z={0.04}>
            <circleGeometry args={[0.028, 24]} />
          </mesh>
          <mesh material={m.carbon} position-z={-0.24} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.035, 0.045, 0.4, 16]} />
          </mesh>
        </group>
      </Part>
    </>
  )
}

function Console() {
  const { mats, glow } = useCabin()
  const m = mats.console
  return (
    <Part id="console" explode={[0, 0.28, 0]}>
      <RoundedBox args={[0.24, 0.36, 1.0]} radius={0.04} position={[0, 0.25, -0.38]} material={m.carbon} />
      <RoundedBox args={[0.21, 0.05, 0.82]} radius={0.02} position={[0, 0.45, -0.3]} material={m.leather} />
      <mesh material={m.stitch} position={[0, 0.477, -0.3]}>
        <boxGeometry args={[0.005, 0.004, 0.76]} />
      </mesh>
      <mesh material={m.chrome} position={[0, 0.52, -0.68]}>
        <sphereGeometry args={[0.04, 20, 16]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={glow.emerald} position={[s * 0.123, 0.36, -0.38]}>
          <boxGeometry args={[0.006, 0.006, 0.96]} />
        </mesh>
      ))}
    </Part>
  )
}

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */
export function CabinModel({ finish, signals }: { finish: FinishId; signals: RefObject<CabinSignals> }) {
  const initialFinish = useRef(finish).current
  const mats = useMemo(
    () => Object.fromEntries(PART_IDS.map((id) => [id, makePartMats(initialFinish)])) as Record<PartId, PartMats>,
    [initialFinish],
  )
  const geos = useMemo(makeGeos, [])
  const glow = useMemo(
    () => ({
      copper: new THREE.MeshBasicMaterial({ color: '#e7a06a', toneMapped: false }),
      emerald: new THREE.MeshBasicMaterial({ color: '#3fd1a6', toneMapped: false }),
      screen: new THREE.MeshBasicMaterial({ color: '#0f3a30', toneMapped: false }),
      dome: new THREE.MeshBasicMaterial({ color: '#ffe2c2', toneMapped: false }),
    }),
    [],
  )
  useEffect(
    () => () => {
      for (const set of Object.values(mats)) for (const mat of Object.values(set)) mat.dispose()
      for (const g of Object.values(geos)) g.dispose()
      for (const g of Object.values(glow)) g.dispose()
    },
    [mats, geos, glow],
  )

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

  const t = useRef(0)
  useFrame((_, dt) => {
    const k = damp(3.2, dt)
    t.current += dt
    const pulse = 0.5 + 0.5 * Math.sin(t.current * 2.4)
    for (const id of PART_IDS) {
      const m = mats[id]
      m.leather.color.lerp(targets.leather, k)
      m.leather.sheenColor.lerp(targets.sheen, k)
      m.leather.roughness += (targets.roughness - m.leather.roughness) * k
      m.insert.color.lerp(targets.insert, k)
      m.insert.sheenColor.lerp(targets.sheen, k)
      m.stitch.color.lerp(targets.stitch, k)
      m.stitch.emissive.lerp(targets.stitch, k)
      const w = signals.current?.weights[id] ?? 0
      for (const key of HIGHLIGHT_KEYS) {
        const mat = m[key] as THREE.MeshStandardMaterial
        mat.emissive.copy(COPPER).multiplyScalar(w * (0.12 + 0.08 * pulse))
      }
      m.stitch.emissiveIntensity = 0.35 + w * (0.9 + 0.5 * pulse)
    }
  })

  return (
    <CabinCtx.Provider value={{ mats, geos, signals, glow }}>
      {/* studio floor */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.052} receiveShadow>
        <circleGeometry args={[3.8, 96]} />
        <meshStandardMaterial color="#0c0c0f" metalness={0.2} roughness={0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <ringGeometry args={[3.4, 3.412, 160]} />
        <meshBasicMaterial color="#B87948" transparent opacity={0.4} />
      </mesh>

      <FloorLayers />
      <Part id="seats" explode={[0, 0.32, 0]}>
        <BucketSeat position={[0.55, 0.06, -0.12]} />
        <BucketSeat position={[-0.55, 0.06, -0.12]} />
        <RearBench />
      </Part>
      <Console />
      <Doors />
      <PillarSide s={-1} />
      <PillarSide s={1} />
      <RoofLiner />
      <Cockpit />
    </CabinCtx.Provider>
  )
}
