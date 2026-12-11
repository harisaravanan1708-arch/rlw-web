import { useState, type ReactNode } from 'react'

interface SmartImageProps {
  src: string
  alt: string
  /** Rendered underneath while loading, and on its own if the image fails (offline, 404, decode error). */
  fallback: ReactNode
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  draggable?: boolean
}

/**
 * Photo with a vector fallback layer. The illustration is always painted first, the photo
 * fades in over it once decoded, and an `onError` drops the <img> entirely, so no
 * broken-image icon can ever appear.
 */
export function SmartImage({
  src,
  alt,
  fallback,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  draggable = false,
}: SmartImageProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading')

  return (
    <div className={`overflow-hidden ${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} ${className}`}>
      <div className="absolute inset-0" aria-hidden={state === 'loaded'}>
        {fallback}
      </div>
      {state !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          draggable={draggable}
          onLoad={(e) => setState(e.currentTarget.naturalWidth > 0 ? 'loaded' : 'error')}
          onError={() => setState('error')}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            state === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
    </div>
  )
}
