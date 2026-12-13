/** Measurements in the 3840×2160 side renders. */
export const SIDE = {
  width: 3840,
  height: 2160,
  left: 230,
  right: 3526,
  cx: 1878,
  cy: 1104,
  ground: 1601,
  rearHub: [903, 1333],
  frontHub: [2920, 1333],
  rimRadius: 220,
} as const
export const SLOT_RADIUS = SIDE.rimRadius * (340 / 322)

/** Extra scale at full zoom: 1 + 1.23 = 2.23×. */
export const ZOOM_GAIN = 1.23

export interface Layout {
  vw: number
  vh: number
  /** Screen px per side-render px. */
  k: number
  carCY: number
  /** Camera origin; y sits on the ground line so the wheel bottoms never move. */
  ox: number
  oy: number
  /** Front hub on screen before the camera is applied. */
  hx: number
  hy: number
}

export function computeLayout(vw: number, vh: number): Layout {
  const mobile = vw <= 600
  const tablet = vw <= 1100
  const carWidth = mobile ? 0.96 : tablet ? 0.88 : 0.74
  const k = Math.min((vw * carWidth) / (SIDE.right - SIDE.left), (vh * 0.5) / 1000)
  const carCY = vh * (mobile ? 0.42 : tablet ? 0.45 : 0.49)
  const hx = vw / 2 + (SIDE.frontHub[0] - SIDE.cx) * k
  const hy = carCY + (SIDE.frontHub[1] - SIDE.cy) * k
  const oy = carCY + (SIDE.ground - SIDE.cy) * k
  // Solve ox so that at full zoom the front hub lands on the target column.
  const target = vw * (tablet ? 0.5 : 0.36)
  const ox = ((1 + ZOOM_GAIN) * hx - target) / ZOOM_GAIN
  return { vw, vh, k, carCY, ox, oy, hx, hy }
}

/** Distance from a point to the farthest viewport corner: the radius that covers everything. */
export const coverRadius = (x: number, y: number, vw: number, vh: number) =>
  Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 2
