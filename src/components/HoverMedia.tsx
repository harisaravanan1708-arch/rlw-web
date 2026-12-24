import { useEffect, useRef } from 'react'
import { FRAME } from '../data/rlwHotspots'
import { PoseController } from '../lib/poseController'

export interface ClipPair {
  forward: string
  reverse: string
}

interface Props {
  /** Clip pairs that actually exist, by hotspot id. A hotspot with no entry has no clip and is skipped here. */
  clips: Record<string, ClipPair | undefined>
  /** The hotspot the pointer or keyboard wants shown, or null for the neutral car. */
  desired: string | null
  /** While true the canvas keeps its last decoded frame untouched (used while the detail view covers it). */
  hold: boolean
  /** Master switch: off for reduced motion, or when the shown car is not the one the clips were rendered from. */
  enabled: boolean
  /** Reports whether the picture is back at the neutral car with nothing playing. */
  onNeutral: (neutral: boolean) => void
}

type Video = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (id: number) => void }

/**
 * One canvas that only ever receives decoded frames from off-DOM videos, so the picture never goes black between clips.
 * The canvas is never cleared: at every handoff it simply keeps the last frame it drew.
 */
export function HoverMedia({ clips, desired, hold, enabled, onNeutral }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const videos = useRef(new Map<string, Video>())
  const holdRef = useRef(hold)
  const clipsRef = useRef(clips)
  const control = useRef<PoseController<string> | null>(null)
  const shown = useRef(false)
  const neutralCb = useRef(onNeutral)
  const stop = useRef<(() => void) | null>(null)
  holdRef.current = hold
  clipsRef.current = clips
  neutralCb.current = onNeutral

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return

    const videoFor = (url: string) => {
      let v = videos.current.get(url)
      if (!v) {
        v = document.createElement('video') as Video
        v.muted = true
        v.playsInline = true
        v.preload = 'auto'
        v.src = url
        videos.current.set(url, v)
      }
      return v
    }

    const draw = (v: Video) => {
      if (holdRef.current || v.readyState < 2 || !v.videoWidth) return
      ctx.drawImage(v, 0, 0, cv.width, cv.height)
      if (!shown.current) {
        shown.current = true
        cv.style.opacity = '1'
      }
    }

    const run = (kind: 'forward' | 'reverse', id: string, done: () => void) => {
      const pair = clipsRef.current[id]
      const url = pair?.[kind]
      if (!url) return done()
      const v = videoFor(url)
      let finished = false
      let frame = 0
      let guard = 0
      const finish = () => {
        if (finished) return
        finished = true
        window.clearTimeout(guard)
        v.removeEventListener('ended', onEnded)
        v.removeEventListener('error', finish)
        if (frame) (v.cancelVideoFrameCallback ? v.cancelVideoFrameCallback(frame) : cancelAnimationFrame(frame))
        stop.current = null
        done()
      }
      const onEnded = () => {
        draw(v)
        finish()
      }
      const tick = () => {
        if (finished) return
        draw(v)
        frame = v.requestVideoFrameCallback ? v.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
      }
      stop.current = () => { v.pause(); finish() }
      v.addEventListener('ended', onEnded)
      v.addEventListener('error', finish)
      // Never wait forever on a clip that stalls or is broken: the guard hands control back, and the last frame stays.
      guard = window.setTimeout(finish, ((v.duration && isFinite(v.duration) ? v.duration : 3) + 2.5) * 1000)
      try {
        v.currentTime = 0
        const p = v.play()
        if (p) p.catch(finish)
      } catch {
        finish()
        return
      }
      tick()
    }

    const c = new PoseController<string>(run)
    control.current = c
    const report = () => neutralCb.current(c.neutral)
    // Poll cheaply for the neutral state instead of threading callbacks through the controller.
    const watch = window.setInterval(report, 80)
    return () => {
      window.clearInterval(watch)
      stop.current?.()
      control.current = null
      videos.current.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load() })
      videos.current.clear()
    }
  }, [])

  // Warm the clips up so the first hover does not wait on a download.
  useEffect(() => {
    if (!enabled) return
    Object.values(clips).forEach((p) => p && [p.forward, p.reverse].forEach((u) => {
      if (!u || videos.current.has(u)) return
      const v = document.createElement('video') as Video
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u
      videos.current.set(u, v)
    }))
  }, [clips, enabled])

  useEffect(() => {
    const c = control.current
    if (!c) return
    c.setDesired(enabled && desired && clips[desired] ? desired : null)
  }, [desired, enabled, clips])

  return (
    <canvas
      ref={canvas}
      data-testid="hover-canvas"
      width={FRAME.width}
      height={FRAME.height}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-0 transition-opacity duration-150"
    />
  )
}
