import type { ImgHTMLAttributes, SyntheticEvent } from 'react'

/** Drawn inline so it can never fail to load. */
const FALLBACK = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#eef0f4"/><path d="M360 560q80-10 150-110t290-100q180 0 300 110 150 20 160 110H360z" fill="#c8102e" opacity=".85"/><circle cx="560" cy="580" r="70" fill="#0f172a"/><circle cx="1070" cy="580" r="70" fill="#0f172a"/><text x="800" y="740" text-anchor="middle" font-family="sans-serif" font-size="42" fill="#0f172a">Raja Lining Works</text></svg>',
)}`

const fallBack = (e: SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget
  if (img.dataset.fallback) return
  img.dataset.fallback = 'true'
  img.src = FALLBACK
}

export function StudioImage({ alt = '', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img alt={alt} decoding="async" loading="eager" draggable={false} onError={fallBack} {...props} />
}
