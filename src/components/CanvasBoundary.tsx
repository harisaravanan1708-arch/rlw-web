import { Component, type ReactNode } from 'react'

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

interface Props {
  fallback: ReactNode
  children: ReactNode
}

/** Shows a photograph instead of the 3D canvas if WebGL is unavailable or the scene throws. */
export class CanvasBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: !hasWebGL() }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('3D studio fell back to a photo:', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
