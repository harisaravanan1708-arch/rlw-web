import { useMemo, useRef, type PointerEvent } from 'react'

export interface DragState {
  /** Extra model yaw in radians. */
  yaw: number
  /** True while the mouse button is held on the stage. */
  held: boolean
}

/**
 * Mouse-drag → yaw for a 3D stage. Touch is left alone so vertical page scroll keeps working on
 * phones. The scene rig eases the yaw back to 0 once the button is released.
 */
export function useDragYaw(sensitivity = 0.006) {
  const state = useRef<DragState>({ yaw: 0, held: false })
  const last = useRef<number | null>(null)

  const handlers = useMemo(
    () => ({
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return
        last.current = e.clientX
        state.current.held = true
        e.currentTarget.setPointerCapture(e.pointerId)
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (last.current === null) return
        const s = state.current
        s.yaw = Math.max(-1.2, Math.min(1.2, s.yaw + (e.clientX - last.current) * sensitivity))
        last.current = e.clientX
      },
      onPointerUp: (e: PointerEvent<HTMLElement>) => {
        last.current = null
        state.current.held = false
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
      },
      onPointerCancel: () => {
        last.current = null
        state.current.held = false
      },
    }),
    [sensitivity],
  )

  return { yaw: state, handlers }
}
