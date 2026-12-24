export type VehicleId = 'hatchback' | 'sedan' | 'suv' | 'luxury'
export type MaterialId = 'nappa' | 'perforated' | 'pu' | 'alcantara'
export type PaletteId = 'obsidian' | 'tan' | 'ivory' | 'espresso'
export type UpgradeId = 'steering' | 'mats' | 'roof' | 'door'

export interface Vehicle {
  id: VehicleId
  label: string
  note: string
  /** Proportions of the 3D seat for this body style. */
  scale: [number, number, number]
}

export interface MaterialSpec {
  id: MaterialId
  label: string
  note: string
  roughness: number
  clearcoat: number
  sheen: number
  bump: 'quilt' | 'perf' | 'grain'
  bumpScale: number
  perforated: boolean
  /** CSS background for the swatch. */
  swatch: string
}

export interface Palette {
  id: PaletteId
  label: string
  stitchLabel: string
  main: string
  bolster: string
  stitch: string
}

export interface Upgrade {
  id: UpgradeId
  label: string
  note: string
}

export interface Spec {
  vehicle: VehicleId
  material: MaterialId
  palette: PaletteId
  upgrades: UpgradeId[]
}

export const VEHICLES: Vehicle[] = [
  { id: 'hatchback', label: 'Hatchback', note: 'Compact cabins, tight curves', scale: [0.94, 0.9, 0.94] },
  { id: 'sedan', label: 'Sedan', note: 'Balanced, everyday comfort', scale: [1, 1, 1] },
  { id: 'suv', label: 'SUV', note: 'Taller, wider seating', scale: [1.06, 1.12, 1.06] },
  { id: 'luxury', label: 'Luxury', note: 'Deep, sculpted seats', scale: [1.12, 1.02, 1.1] },
]

export const MATERIALS: MaterialSpec[] = [
  {
    id: 'nappa',
    label: 'Nappa Finish',
    note: 'Soft, smooth grain with a fine sheen',
    roughness: 0.38,
    clearcoat: 0.3,
    sheen: 0.4,
    bump: 'quilt',
    bumpScale: 1.2,
    perforated: false,
    swatch: 'linear-gradient(135deg,#2a2a2e,#0f0f11 55%,#3a3a40)',
  },
  {
    id: 'perforated',
    label: 'Perforated Sport',
    note: 'Breathable micro-perforated panels',
    roughness: 0.5,
    clearcoat: 0.1,
    sheen: 0.2,
    bump: 'perf',
    bumpScale: 2,
    perforated: true,
    swatch: 'radial-gradient(circle at 3px 3px,#000 1.2px,transparent 1.6px) 0 0/7px 7px, #2d2d31',
  },
  {
    id: 'pu',
    label: 'Classic PU',
    note: 'Durable, easy-clean leatherette',
    roughness: 0.62,
    clearcoat: 0.1,
    sheen: 0.1,
    bump: 'grain',
    bumpScale: 1.4,
    perforated: false,
    swatch: 'linear-gradient(160deg,#4a4a50,#25252a)',
  },
  {
    id: 'alcantara',
    label: 'Alcantara Suede',
    note: 'Matte, grippy, low-glare suede',
    roughness: 0.96,
    clearcoat: 0,
    sheen: 1,
    bump: 'grain',
    bumpScale: 2.4,
    perforated: false,
    swatch: 'linear-gradient(135deg,#3a3a3e,#1c1c1f 60%,#47474c)',
  },
]

export const PALETTES: Palette[] = [
  { id: 'obsidian', label: 'Obsidian Black', stitchLabel: 'Crimson stitch', main: '#1c1c20', bolster: '#0c0c0e', stitch: '#d32f2f' },
  { id: 'tan', label: 'Tan Saddle', stitchLabel: 'Black stitch', main: '#b87a48', bolster: '#2b2119', stitch: '#161616' },
  { id: 'ivory', label: 'Ivory Beige', stitchLabel: 'Walnut stitch', main: '#eadfca', bolster: '#c1b08f', stitch: '#7a5a38' },
  { id: 'espresso', label: 'Espresso Brown', stitchLabel: 'Gold stitch', main: '#4b3527', bolster: '#271a13', stitch: '#d1a55f' },
]

export const UPGRADES: Upgrade[] = [
  { id: 'steering', label: 'Steering Wrap', note: 'Hand-stitched grip' },
  { id: 'mats', label: '7D Floor Mats', note: 'Full-coverage diamond mats' },
  { id: 'roof', label: 'Roof Lining', note: 'Fresh headliner fabric' },
  { id: 'door', label: 'Door Pad Detailing', note: 'Matching stitched door pads' },
]

export const STEPS = ['Vehicle', 'Material', 'Colour & Stitch', 'Upgrades'] as const

export const DEFAULT_SPEC: Spec = { vehicle: 'sedan', material: 'nappa', palette: 'obsidian', upgrades: [] }

const find = <T extends { id: string }>(list: T[], id: string) => list.find((item) => item.id === id) ?? list[0]
export const vehicleOf = (spec: Spec) => find(VEHICLES, spec.vehicle)
export const materialOf = (spec: Spec) => find(MATERIALS, spec.material)
export const paletteOf = (spec: Spec) => find(PALETTES, spec.palette)

/** One-line description used in the enquiry form and the saved lead. */
export function describeSpec(spec: Spec): string {
  const upgrades = UPGRADES.filter((u) => spec.upgrades.includes(u.id)).map((u) => u.label)
  const palette = paletteOf(spec)
  return [
    `3D Studio spec: ${vehicleOf(spec).label}`,
    materialOf(spec).label,
    `${palette.label} + ${palette.stitchLabel}`,
    upgrades.length ? `Upgrades: ${upgrades.join(', ')}` : 'No extra upgrades',
  ].join(' · ')
}
