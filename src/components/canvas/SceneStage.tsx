import { Component, Suspense, lazy, useState, type ReactNode } from 'react'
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
 */
export function SceneStage({ fallback, ...props }: Omit<CarInteriorSceneProps, 'onContextLost'> & { fallback: ReactNode }) {
  const [lost, setLost] = useState(false)
  if (lost || !hasWebGL()) return <>{fallback}</>
  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <CarInteriorScene {...props} onContextLost={() => setLost(true)} />
      </Suspense>
    </CanvasErrorBoundary>
  )
}
