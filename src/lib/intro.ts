import { reducedMotion } from './motion'

/**
 * Coordinates the page-load opening (Preloader) with the things that reveal after it: the hero timeline and the navbar.
 * The reveal is triggered once per fresh page load, as the shutters are parting, or at once when Skip is pressed.
 * It lives at module level on purpose: hash navigation and modal closes never re-run it, only a real reload does.
 */
export const REVEAL_AT = 1.25

let revealed = reducedMotion()
let skipped = false
const waiting = new Set<(skipped: boolean) => void>()

export const isRevealed = () => revealed

/** Calls `cb` when the reveal starts (immediately if it already has). Returns an unsubscribe function. */
export function whenRevealed(cb: (skipped: boolean) => void) {
  if (revealed) {
    cb(skipped)
    return () => undefined
  }
  waiting.add(cb)
  return () => void waiting.delete(cb)
}

export function triggerReveal(wasSkipped = false) {
  if (revealed) return
  revealed = true
  skipped = wasSkipped
  waiting.forEach((cb) => cb(wasSkipped))
  waiting.clear()
}
