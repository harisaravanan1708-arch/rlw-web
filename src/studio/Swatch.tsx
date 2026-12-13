import type { CSSProperties } from 'react'

/** Dual-tone leather / suede chip. */
export function Swatch({ colors }: { colors: string[] }) {
  return <span className="swatch" aria-hidden="true" style={{ '--a': colors[0], '--b': colors[1] } as CSSProperties} />
}
