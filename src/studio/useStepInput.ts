import { useEffect, useRef } from 'react'

const NEXT = ['ArrowRight', 'ArrowDown', 'PageDown', ' ']
const PREV = ['ArrowLeft', 'ArrowUp', 'PageUp']

/**
 * Wheel, swipe and arrow keys step through the options of the active step only; they never change step.
 * Disabled on the Finish step so its panel and form behave natively.
 */
export function useStepInput(cycle: (delta: number) => void, enabled: boolean) {
  const latest = useRef(cycle)
  latest.current = cycle

  useEffect(() => {
    if (!enabled) return
    let lastStep = 0
    let lastWheel = 0
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch zoom
      e.preventDefault()
      const now = performance.now()
      const quiet = now - lastWheel > 160
      lastWheel = now
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      // One option per gesture; trackpad momentum is ignored until it goes quiet.
      if (Math.abs(delta) < 8 || now - lastStep < 420 || (!quiet && now - lastStep < 1000)) return
      lastStep = now
      latest.current(Math.sign(delta))
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, textarea')) return
      const delta = NEXT.includes(e.key) ? 1 : PREV.includes(e.key) ? -1 : 0
      if (!delta) return
      e.preventDefault()
      latest.current(delta)
    }

    let start: { x: number; y: number } | null = null
    const onTouchStart = (e: TouchEvent) => {
      // The package row scrolls and the comparison slider drags natively.
      start = (e.target as HTMLElement).closest('.packs, .compare') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.x
      const dy = e.changedTouches[0].clientY - start.y
      start = null
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (Math.abs(delta) > 44) latest.current(delta < 0 ? 1 : -1)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [enabled])
}
