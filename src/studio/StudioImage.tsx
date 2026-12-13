import type { ImgHTMLAttributes, SyntheticEvent } from 'react'
import { art } from '../lib/brand'

/** Shown if a photograph fails to load. */
const FALLBACK = art('pkg-01-seats-floor')

const fallBack = (e: SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget
  if (img.dataset.fallback) return
  img.dataset.fallback = 'true'
  img.src = FALLBACK
}

export function StudioImage({ alt = '', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img alt={alt} decoding="async" loading="eager" draggable={false} onError={fallBack} {...props} />
}
