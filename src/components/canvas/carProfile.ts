/*
 * Side profile of the stylised sports sedan, in world units (z = length, front at −z; y = up).
 * Plain math only (no three.js), so the SVG fallback can draw the exact same silhouette.
 * The cabin model spans z ≈ −1.7…1.6, y 0…2, x ±1.15; the shell is sized around it.
 */

export type Pt = [number, number]

export const WHEELS = { front: -2.75, rear: 2.1, y: 0.06 } as const
export const ARCH_R = 0.68
export const BODY_HALF_W = 1.36
export const GLASS_HALF_W = 1.1
export const GROUND_Y = WHEELS.y - 0.56

const SILL_Y = -0.1

/** Centripetal-ish Catmull-Rom through key points (open curve), `n` samples per segment. */
function smooth(pts: Pt[], n = 8): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    for (let s = 0; s < n; s++) {
      const t = s / n
      const t2 = t * t
      const t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

/** Wheel arch: up and over the wheel, from front edge to rear edge. */
function arch(cz: number, n = 18): Pt[] {
  const pts: Pt[] = [[cz - ARCH_R, SILL_Y]]
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI
    pts.push([cz + Math.cos(a) * ARCH_R, WHEELS.y + Math.sin(a) * ARCH_R])
  }
  pts.push([cz + ARCH_R, SILL_Y])
  return pts
}

/** Lower body: underside with wheel arches, then the upper contour from tail to nose. */
export const BODY_PROFILE: Pt[] = [
  [-4.05, SILL_Y],
  ...arch(WHEELS.front),
  ...arch(WHEELS.rear),
  [3.25, SILL_Y],
  ...smooth([
    [3.25, SILL_Y],
    [3.42, 0.2],
    [3.46, 0.6],
    [3.4, 0.98],
    [3.2, 1.15],
    [2.55, 1.2],
    [2.3, 1.18],
    [0.6, 1.14],
    [-1.0, 1.1],
    [-1.75, 1.06],
    [-2.7, 0.98],
    [-3.5, 0.86],
    [-3.98, 0.72],
    [-4.2, 0.52],
    [-4.26, 0.25],
    [-4.12, 0.0],
    [-4.05, SILL_Y],
  ]).slice(1, -1),
]

/** Greenhouse (glass + roof), sitting on the belt line. */
export const GLASS_PROFILE: Pt[] = [
  [-1.72, 1.04],
  ...smooth([
    [-1.72, 1.04],
    [-1.2, 1.5],
    [-0.62, 2.04],
    [0.0, 2.16],
    [0.7, 2.15],
    [1.3, 2.02],
    [1.9, 1.6],
    [2.36, 1.17],
  ]).slice(1),
  [0.6, 1.12],
]

/** SVG path ("M … Z") for a profile, mapping world (z, y) → (x, y) with the given scale and origin. */
export function profilePath(pts: Pt[], scale: number, ox: number, oy: number): string {
  return (
    pts.map(([z, y], i) => `${i ? 'L' : 'M'}${(ox + z * scale).toFixed(1)} ${(oy - y * scale).toFixed(1)}`).join(' ') + ' Z'
  )
}
