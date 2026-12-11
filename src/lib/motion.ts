import { useMotionValue, useSpring, useReducedMotion, type Variants } from 'framer-motion'
import { useCallback, useRef, type PointerEvent } from 'react'
import { NAV_OFFSET, getLenis } from './smooth'

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1]

export const SPRING_SOFT = { type: 'spring', stiffness: 120, damping: 20, mass: 0.8 } as const
export const SPRING_SNAPPY = { type: 'spring', stiffness: 320, damping: 26 } as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
}

export const stagger = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
})

/** Masked line reveal: parent must be `overflow-hidden`. */
export const lineReveal: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 1, ease: EASE_OUT } },
}

export const hudPop: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING_SOFT },
}

export const inViewOnce = { once: true, amount: 0.3 } as const

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
/** Frame-rate independent damping factor. */
export const damp = (lambda: number, dt: number) => 1 - Math.exp(-lambda * dt)

export function scrollToId(id: string, reduced = false) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  const lenis = getLenis()
  if (lenis && !reduced) {
    lenis.scrollTo(id === 'top' ? 0 : el, {
      offset: id === 'top' ? 0 : NAV_OFFSET,
      duration: 1.6,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    })
    return
  }
  if (id === 'top') window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

/** Magnetic hover — element drifts toward the pointer, springs back on leave. */
export function useMagnetic<T extends HTMLElement>(strength = 0.35) {
  const reduced = useReducedMotion()
  const ref = useRef<T>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 220, damping: 16, mass: 0.4 })
  const y = useSpring(my, { stiffness: 220, damping: 16, mass: 0.4 })

  const onPointerMove = useCallback(
    (e: PointerEvent<T>) => {
      if (reduced || !ref.current || e.pointerType !== 'mouse') return
      const r = ref.current.getBoundingClientRect()
      mx.set((e.clientX - (r.left + r.width / 2)) * strength)
      my.set((e.clientY - (r.top + r.height / 2)) * strength)
    },
    [mx, my, reduced, strength],
  )
  const onPointerLeave = useCallback(() => {
    mx.set(0)
    my.set(0)
  }, [mx, my])

  return { ref, style: { x, y }, onPointerMove, onPointerLeave }
}
