import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { CarInteriorSceneProps } from './CarInteriorScene'

const CarInteriorScene = lazy(() => import('./CarInteriorScene'))

let webglSupport: boolean | null = null
function hasWebGL(): boolean {
  if (webglSupport !== null) return webglSupport
  try {
    const c = document.createElement('canvas')
    const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    webglSupport = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}

class CanvasErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.warn('[RLW] 3D stage disabled, using fallback:', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * WebGL stage with three layers of protection: capability check → error boundary →
 * context-loss handler. Any failure swaps in the vector fallback; the page never crashes.
 * A lost context (GPU reset, browser context limit, memory pressure) is retried; the stage only
 * stays on the drawing after repeated losses in a short window.
 */
const RETRY_MS = 1500
const MAX_LOSSES = 3
const LOSS_WINDOW_MS = 60_000
export function SceneStage({ fallback, ...props }: Omit<CarInteriorSceneProps, 'onContextLost'> & { fallback: ReactNode }) {
  const [lost, setLost] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const losses = useRef<number[]>([])
  const onContextLost = useCallback(() => {
    const now = performance.now()
    losses.current = [...losses.current.filter((t) => now - t < LOSS_WINDOW_MS), now]
    setLost(true)
    if (losses.current.length >= MAX_LOSSES) setGaveUp(true)
  }, [])
  useEffect(() => {
    if (!lost || gaveUp) return
    const t = window.setTimeout(() => setLost(false), RETRY_MS)
    return () => window.clearTimeout(t)
  }, [lost, gaveUp])
  // Build the WebGL context when the stage nears the viewport; release it after it has been
  // off-screen for a while so only ~1–2 GPU contexts are alive at once (kinder to phones).
  const [armed, setArmed] = useState(props.active)
  useEffect(() => {
    if (props.active) {
      setArmed(true)
      // Coming back to a stage that gave up: try again if the last loss was a while ago.
      const last = losses.current[losses.current.length - 1] ?? 0
      if (performance.now() - last > 15_000) {
        losses.current = []
        setGaveUp(false)
        setLost(false)
      }
      return
    }
    const t = window.setTimeout(() => setArmed(false), 6000)
    return () => window.clearTimeout(t)
  }, [props.active])
  if (lost || !hasWebGL() || !armed) {
    // `contents` keeps layout identical; the attribute says why the drawing is showing.
    const why = !hasWebGL() ? 'no-webgl' : gaveUp ? 'context-lost' : lost ? 'recovering' : 'idle'
    return (
      <div className="contents" data-stage={why}>
        {fallback}
      </div>
    )
  }
  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <CarInteriorScene {...props} onContextLost={onContextLost} />
      </Suspense>
    </CanvasErrorBoundary>
  )
}
