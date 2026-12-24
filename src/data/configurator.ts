export type VehicleId = 'hatchback' | 'sedan' | 'suv' | 'luxury'
export type MaterialId = 'nappa' | 'perforated' | 'pu' | 'alcantara'
export type PaletteId = 'obsidian' | 'tan' | 'ivory' | 'espresso'
export type PartId = 'seat' | 'steering' | 'mats' | 'roof' | 'door'

export interface Vehicle {
  id: VehicleId
  label: string
  note: string
}

export interface MaterialSpec {
  id: MaterialId
  label: string
  note: string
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

export interface Part {
  id: PartId
  /** Full name, used in the panel and the enquiry. */
  label: string
  /** Short name for callouts. */
  short: string
  note: string
  /** Materials that make sense for this part. */
  materials: MaterialId[]
}

export interface PartChoice {
  on: boolean
  material: MaterialId
  palette: PaletteId
}

export interface Spec {
  vehicle: VehicleId
  parts: Record<PartId, PartChoice>
}

export const VEHICLES: Vehicle[] = [
  { id: 'hatchback', label: 'Hatchback', note: 'Compact cabins, tight curves' },
  { id: 'sedan', label: 'Sedan', note: 'Balanced, everyday comfort' },
  { id: 'suv', label: 'SUV', note: 'Taller, wider seating' },
  { id: 'luxury', label: 'Luxury', note: 'Deep, sculpted seats' },
]

export const MATERIALS: MaterialSpec[] = [
  {
    id: 'nappa',
    label: 'Nappa Finish',
    note: 'Soft, smooth grain with a fine sheen',
    swatch: 'linear-gradient(135deg,#2a2a2e,#0f0f11 55%,#3a3a40)',
  },
  {
    id: 'perforated',
    label: 'Perforated Sport',
    note: 'Breathable micro-perforated panels',
    swatch: 'radial-gradient(circle at 3px 3px,#000 1.2px,transparent 1.6px) 0 0/7px 7px, #2d2d31',
  },
  {
    id: 'pu',
    label: 'Classic PU',
    note: 'Durable, easy-clean leatherette',
    swatch: 'linear-gradient(160deg,#4a4a50,#25252a)',
  },
  {
    id: 'alcantara',
    label: 'Alcantara Suede',
    note: 'Matte, grippy, low-glare suede',
    swatch: 'linear-gradient(135deg,#3a3a3e,#1c1c1f 60%,#47474c)',
  },
]

export const PALETTES: Palette[] = [
  { id: 'obsidian', label: 'Obsidian Black', stitchLabel: 'Crimson stitch', main: '#1c1c20', bolster: '#0c0c0e', stitch: '#d32f2f' },
  { id: 'tan', label: 'Tan Saddle', stitchLabel: 'Black stitch', main: '#b87a48', bolster: '#2b2119', stitch: '#161616' },
  { id: 'ivory', label: 'Ivory Beige', stitchLabel: 'Walnut stitch', main: '#eadfca', bolster: '#c1b08f', stitch: '#7a5a38' },
  { id: 'espresso', label: 'Espresso Brown', stitchLabel: 'Gold stitch', main: '#4b3527', bolster: '#271a13', stitch: '#d1a55f' },
]

export const PARTS: Part[] = [
  { id: 'seat', label: 'Custom Seat Covers', short: 'Seat Covers', note: 'Front and rear cabin upholstery', materials: ['nappa', 'perforated', 'pu', 'alcantara'] },
  { id: 'steering', label: 'Steering Wheel Wrap', short: 'Steering Wrap', note: 'Hand-stitched grip', materials: ['nappa', 'perforated', 'pu', 'alcantara'] },
  { id: 'mats', label: '7D / 3D Floor Matting', short: 'Floor Matting', note: 'Full cabin floor coverage', materials: ['pu', 'perforated'] },
  { id: 'roof', label: 'Roof & Pillar Re-Lining', short: 'Roof & Pillars', note: 'Headliner and A, B and C pillars', materials: ['alcantara', 'pu', 'nappa'] },
  { id: 'door', label: 'Door Pad Detailing', short: 'Door Pads', note: 'Stitched armrests and inserts', materials: ['nappa', 'perforated', 'pu', 'alcantara'] },
]

const choice = (material: MaterialId, on = false): PartChoice => ({ on, material, palette: 'obsidian' })

export const DEFAULT_SPEC: Spec = {
  vehicle: 'sedan',
  parts: {
    seat: choice('nappa', true),
    steering: choice('alcantara'),
    mats: choice('pu'),
    roof: choice('alcantara'),
    door: choice('nappa'),
  },
}

const find = <T extends { id: string }>(list: T[], id: string) => list.find((item) => item.id === id) ?? list[0]
export const partOf = (id: PartId) => find(PARTS, id)
export const vehicleOf = (spec: Spec) => find(VEHICLES, spec.vehicle)
export const materialById = (id: MaterialId) => find(MATERIALS, id)
export const paletteById = (id: PaletteId) => find(PALETTES, id)
export const selectedParts = (spec: Spec) => PARTS.filter((p) => spec.parts[p.id].on)

/** One-line description used in the enquiry form and the saved lead. */
export function describeSpec(spec: Spec): string {
  const parts = selectedParts(spec).map((p) => {
    const c = spec.parts[p.id]
    const palette = paletteById(c.palette)
    return `${p.label}: ${materialById(c.material).label}, ${palette.label} + ${palette.stitchLabel.toLowerCase()}`
  })
  return [`Studio spec: ${vehicleOf(spec).label}`, ...(parts.length ? parts : ['No parts selected'])].join(' | ')
}
