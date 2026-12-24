import { useEffect, useState } from 'react'
import type { Service } from '../data/content'

const base = `${import.meta.env.BASE_URL}services/`
let listing: Promise<Set<string>> | null = null
let warned = false

function load() {
  listing ??= fetch(`${base}media.json`, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : { files: [] }))
    .then((j: { files?: string[] }) => new Set(j.files ?? []))
    .catch(() => new Set<string>())
  return listing
}

/** Resolves each service's photo. A service with a dedicated slot never falls back to another service's photo: it returns '' until its file exists. */
export function useServicePhotos(services: Service[]) {
  const [files, setFiles] = useState<Set<string> | null>(null)
  useEffect(() => {
    let live = true
    load().then((f) => {
      if (!live) return
      setFiles(f)
      if (!warned) {
        warned = true
        const gaps = services.filter((s) => s.slot && !f.has(s.slot)).map((s) => `public/services/${s.slot} (${s.title})`)
        if (gaps.length) console.warn(`[RLW media] service photo slot(s) still empty, showing a placeholder:\n - ${gaps.join('\n - ')}`)
      }
    })
    return () => { live = false }
  }, [services])
  return (s: Service) => (s.slot ? (files?.has(s.slot) ? base + s.slot : '') : s.photo)
}
