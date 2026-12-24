import type { MaterialId, PaletteId, PartId, VehicleId } from './configurator'
import { photo } from './photos'

/** Photos you add under public/configurator/ are referenced with this helper. */
export const configuratorPhoto = (name: string) => `${import.meta.env.BASE_URL}configurator/${name}.jpg`

export interface BasePhoto {
  src: string
  /** Stitching in this photo is a thin light-grey line, not a coloured one. */
  greyStitch?: boolean
}

/** One reference cabin photograph per material. Colours are applied on top of these in the browser. */
export const BASE_PHOTOS: Record<MaterialId, BasePhoto> = {
  nappa: { src: photo('pkg-01-seats-floor'), greyStitch: true },
  perforated: { src: photo('pkg-05-pillars-beading') },
  pu: { src: photo('pkg-05-pillars-beading') },
  alcantara: { src: photo('pkg-04-sedan-makeover') },
}

/**
 * Real photographs that replace the generated recolour in the part detail card.
 * Keys, most specific first: `part:material:palette`, `material:palette`. Example: { 'seat:nappa:tan': configuratorPhoto('nappa-tan') }
 */
export const REAL_PHOTOS: Record<string, string> = {}

export const realPhotoFor = (_vehicle: VehicleId, part: PartId, material: MaterialId, palette: PaletteId): string | undefined =>
  REAL_PHOTOS[`${part}:${material}:${palette}`] ?? REAL_PHOTOS[`${material}:${palette}`]

/** How each part is framed inside the cabin photograph (a CSS crop), and a fixed photo for parts the cabin shot cannot show. */
export interface DetailFrame {
  position: string
  zoom: number
  fixed?: string
}

export const DETAIL_FRAMES: Record<PartId, DetailFrame> = {
  seat: { position: '22% 48%', zoom: 1.05 },
  steering: { position: '100% 46%', zoom: 2.3 },
  door: { position: '80% 56%', zoom: 1.9 },
  mats: { position: '56% 100%', zoom: 1.9 },
  roof: { position: '45% 20%', zoom: 1, fixed: photo('pkg-02-roof-lining') },
}
