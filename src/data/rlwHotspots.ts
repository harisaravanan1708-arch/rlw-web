import type { PartId } from './configurator'
import { photo } from './photos'

/** The shared image plane is a fixed 1672:941 frame. Every position below is a percentage of that frame, never of the viewport. */
export const FRAME = { width: 1672, height: 941 }

/**
 * Finishes for the car on the plane. Each is a transparent cut-out render; replace a file in public/rlw-media/cars/
 * (same name) or point `src` at a full 1672×941 studio render. Hover clips are only played for `CLIPS_FINISH`,
 * because a clip's frames must be of that same car.
 */
export const FINISHES = [
  { id: 'pearl', label: 'Pearl White', swatch: '#ece9e2', src: 'rlw-media/cars/car-pearl.webp' },
  { id: 'obsidian', label: 'Obsidian Black', swatch: '#15161a', src: 'rlw-media/cars/car-obsidian.webp' },
  { id: 'crimson', label: 'Crimson Red', swatch: '#a3151b', src: 'rlw-media/cars/car-crimson.webp' },
  { id: 'copper', label: 'Burnished Copper', swatch: '#a8602f', src: 'rlw-media/cars/car-copper.webp' },
] as const
export type FinishId = (typeof FINISHES)[number]['id']
export const DEFAULT_FINISH: FinishId = 'pearl'
export const CLIPS_FINISH: FinishId = 'pearl'

/** A photograph used while a slot is still empty. It is a different photo per job, never one image repeated. */
export interface ReferencePhoto {
  src: string
  note: string
}

export interface RlwHotspot {
  id: PartId
  n: number
  /** Position on the plane, percent. */
  x: number
  y: number
  label: string
  /** Callout card position on the plane, percent (top-left), and the edge the leader line leaves from. */
  callout: { x: number; y: number; edge: 'top' | 'bottom' }
  title: string
  /** The RLW job, in one or two sentences. */
  description: string
  /** Detail photograph slot in public/rlw-media/ (file name only). */
  image: string
  /** Hover clips: forward = neutral car to this pose, reverse = this pose back to neutral. File names in public/rlw-media/. */
  forward: string
  reverse: string
  /** Shown until `image` exists. */
  reference?: ReferencePhoto
}

export const HOTSPOTS: RlwHotspot[] = [
  {
    id: 'seat', n: 1, x: 50, y: 39.5, label: 'Seat Covers',
    callout: { x: 70, y: 4, edge: 'bottom' },
    title: 'Custom Seat Covers',
    description: 'Contoured dual-tone leatherette covers, pattern-cut to your exact front and rear seats and tension-fitted over fresh foam.',
    image: '01-seats-detail.png', forward: '01-seats-forward.mp4', reverse: '01-seats-reverse.mp4',
    reference: { src: photo('pkg-01-seats-floor'), note: 'Reference render' },
  },
  {
    id: 'steering', n: 2, x: 40.5, y: 40, label: 'Steering Wrap',
    callout: { x: 4, y: 4, edge: 'bottom' },
    title: 'Steering Wheel Wrap',
    description: 'A hand-stitched grip in perforated leather or suede, wrapped around the rim without removing the airbag.',
    image: '02-steering-detail.png', forward: '02-steering-forward.mp4', reverse: '02-steering-reverse.mp4',
    reference: { src: photo('pkg-06-dashboard-steering'), note: 'Reference photo, see credits' },
  },
  {
    id: 'mats', n: 3, x: 47.5, y: 62.5, label: 'Floor Matting',
    callout: { x: 56, y: 83, edge: 'top' },
    title: '7D / 3D Floor Matting',
    description: 'Full-coverage, diamond-stitched mats moulded to your model’s footwell, with raised edges and a non-slip backing.',
    image: '03-mats-detail.png', forward: '03-mats-forward.mp4', reverse: '03-mats-reverse.mp4',
  },
  {
    id: 'roof', n: 4, x: 53, y: 32.5, label: 'Roof & Pillars',
    callout: { x: 37, y: 4, edge: 'bottom' },
    title: 'Roof & Pillar Re-Lining',
    description: 'A fresh headliner and wrapped A, B and C pillars, with roof beading, dome light and visors refitted clean.',
    image: '05-roof-detail.png', forward: '05-roof-forward.mp4', reverse: '05-roof-reverse.mp4',
    reference: { src: photo('pkg-02-roof-lining'), note: 'Reference photo, see credits' },
  },
  {
    id: 'door', n: 5, x: 46.5, y: 53, label: 'Door Pads',
    callout: { x: 14, y: 83, edge: 'top' },
    title: 'Door Pad Detailing',
    description: 'Stitched door armrests and upholstered insert panels, matched to the seats, with damping behind the panel.',
    image: '04-doorpad-detail.png', forward: '04-doorpad-forward.mp4', reverse: '04-doorpad-reverse.mp4',
    reference: { src: photo('pkg-03-door-damping'), note: 'Reference photo, see credits' },
  },
]

export const hotspotOf = (id: PartId) => HOTSPOTS.find((h) => h.id === id) ?? HOTSPOTS[0]
