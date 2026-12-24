import type { PartId } from './configurator'

const base = import.meta.env.BASE_URL

/**
 * Showroom stage media. Drop final renders into public/showroom/ and update the paths here.
 *  - HERO_CAR: the full car, side-on, with a transparent background (PNG or WebP, 16:9, 2500px or wider).
 *    A render on a pure black background also works: set `blend: true` to screen-blend it (only reliable where nothing transforms its parents).
 *  - CUTAWAY_PARTS: optional full-frame cutaway/exploded render per part, same framing as HERO_CAR. Shown over the car when that part is focused.
 *  - HERO_VIDEO: optional MP4/WebM that scrubs with scroll in the hero (leave empty to use the still).
 */
export const HERO_CAR = { src: `${base}rlw-media/cars/car-pearl.webp`, blend: false }

export const CUTAWAY_PARTS: Partial<Record<PartId, string>> = {
  // seat: `${base}showroom/cutaway-parts/seat.png`,
  // steering: `${base}showroom/cutaway-parts/steering.png`,
  // mats: `${base}showroom/cutaway-parts/mats.png`,
  // roof: `${base}showroom/cutaway-parts/roof.png`,
  // door: `${base}showroom/cutaway-parts/door.png`,
}

export const HERO_VIDEO = ''

/** Width / height of HERO_CAR. */
export const CAR_ASPECT = 16 / 9

/** Where the car sits in its image (fractions): the point that is centred on the stage, and the ground line. */
export const CAR_CENTRE = { u: 0.49, v: 0.53 }
/** Scale of the car image relative to the stage width. */
export const CAR_SCALE = 1

export interface Zone {
  id: PartId
  /** Position of the zone on the car, as fractions of the car image. */
  u: number
  v: number
  /** Callout label position in stage percent (top-left of the card) and which edge the leader line leaves from. */
  label: { x: number; y: number; edge: 'top' | 'bottom' }
}

/** Zone points sit on the cabin as seen through the glass and along the door. Adjust u/v if your render is framed differently. */
export const ZONES: Zone[] = [
  { id: 'seat', u: 0.5, v: 0.395, label: { x: 70, y: 3, edge: 'bottom' } },
  { id: 'steering', u: 0.405, v: 0.4, label: { x: 4, y: 3, edge: 'bottom' } },
  { id: 'mats', u: 0.475, v: 0.625, label: { x: 56, y: 83, edge: 'top' } },
  { id: 'roof', u: 0.53, v: 0.325, label: { x: 37, y: 3, edge: 'bottom' } },
  { id: 'door', u: 0.465, v: 0.53, label: { x: 14, y: 83, edge: 'top' } },
]

