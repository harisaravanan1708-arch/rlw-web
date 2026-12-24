import { useEffect, useState } from 'react'
import { paletteById, type MaterialId, type PaletteId, type PartId, type VehicleId } from '../data/configurator'
import { BASE_PHOTOS, realPhotoFor } from '../data/configuratorMedia'
import { preload, recolour } from './recolour'

/** A cabin photograph for a material and palette: a real job photo if one is registered, otherwise the reference cabin recoloured. */
export function useCabinPhoto(vehicle: VehicleId, part: PartId, material: MaterialId, palette: PaletteId) {
  const base = BASE_PHOTOS[material]
  const real = realPhotoFor(vehicle, part, material, palette)
  const [url, setUrl] = useState(real ?? base.src)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    const job = real
      ? preload(real).then(() => real)
      : palette === 'obsidian'
        ? preload(base.src).then(() => base.src)
        : recolour(base, paletteById(palette))
    setBusy(true)
    job
      .then((u) => alive && setUrl(u))
      .catch(() => alive && setUrl(base.src))
      .finally(() => alive && setBusy(false))
    return () => {
      alive = false
    }
  }, [vehicle, part, material, palette, base, real])

  return { url, busy }
}
