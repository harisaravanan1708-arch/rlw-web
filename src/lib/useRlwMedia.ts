import { useEffect, useState } from 'react'
import { HOTSPOTS, type RlwHotspot } from '../data/rlwHotspots'

const base = `${import.meta.env.BASE_URL}rlw-media/`
let listing: Promise<Set<string>> | null = null
let warned = false

/** public/rlw-media/media.json is written by `npm run media`. Reading one list avoids probing files that may not exist (404s). */
function loadListing() {
  listing ??= fetch(`${base}media.json`, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : { files: [] }))
    .then((j: { files?: string[] }) => new Set(j.files ?? []))
    .catch(() => new Set<string>())
  return listing
}

export type SlotKind = 'rlw' | 'reference' | 'missing'
export interface ResolvedSlot {
  kind: SlotKind
  /** Detail photograph to show, or '' when the slot is empty and has no reference photo. */
  src: string
  note: string
  forward: string
  reverse: string
}

export function useRlwMedia() {
  const [files, setFiles] = useState<Set<string> | null>(null)
  useEffect(() => {
    let live = true
    loadListing().then((f) => {
      if (!live) return
      setFiles(f)
      if (!warned) {
        warned = true
        const gaps = HOTSPOTS.filter((h) => !f.has(h.image)).map((h) => `${h.image} (${h.reference ? 'using a reference photo' : 'no photo, showing a placeholder'})`)
        if (gaps.length) console.warn(`[RLW media] ${gaps.length} detail slot(s) in public/rlw-media/ are still empty:\n - ${gaps.join('\n - ')}`)
        const clips = HOTSPOTS.filter((h) => !(f.has(h.forward) && f.has(h.reverse))).map((h) => h.id)
        if (clips.length) console.warn(`[RLW media] hover clips missing for: ${clips.join(', ')}. Those hotspots use the highlight fallback.`)
      }
    })
    return () => { live = false }
  }, [])

  const resolve = (h: RlwHotspot): ResolvedSlot => {
    const hasImage = !!files?.has(h.image)
    const hasClips = !!files && files.has(h.forward) && files.has(h.reverse)
    const common = { forward: hasClips ? base + h.forward : '', reverse: hasClips ? base + h.reverse : '' }
    if (hasImage) return { kind: 'rlw', src: base + h.image, note: '', ...common }
    if (h.reference) return { kind: 'reference', src: h.reference.src, note: h.reference.note, ...common }
    return { kind: 'missing', src: '', note: 'Detail photo coming soon', ...common }
  }
  return { ready: files !== null, resolve }
}
