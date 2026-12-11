import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/** Single Lenis instance for the page (null when reduced motion is requested or before init). */
let lenis: Lenis | null = null

export const NAV_OFFSET = -84

/**
 * Weighted, inertial "showroom" scrolling. Lenis drives the native window scroll position,
 * so Framer Motion's useScroll, position: sticky and scroll listeners keep working unchanged.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: true,
    // Touch keeps native momentum scrolling: it feels right on phones and is cheaper.
    syncTouch: false,
  })
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

export function getLenis() {
  return lenis
}
