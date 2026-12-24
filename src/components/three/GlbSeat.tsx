import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Palette } from '../../data/configurator'

/**
 * Drop-in replacement for the procedural seat. Point VITE_SEAT_GLB_URL at a (Draco-compressed) .glb whose
 * materials are named with "stitch" for thread and "leather" or "seat" for the main surfaces; their colours
 * then follow the palette chosen in the configurator.
 */
export function GlbSeat({ url, palette }: { url: string; palette: Palette }) {
  const { scene } = useGLTF(url)
  const model = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue
        const name = material.name.toLowerCase()
        if (name.includes('stitch')) material.color.set(palette.stitch)
        else if (name.includes('leather') || name.includes('seat')) material.color.set(palette.main)
      }
    })
  }, [model, palette])

  return <primitive object={model} />
}
