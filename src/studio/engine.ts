/**
 * Zero-dependency animation engine: one requestAnimationFrame loop driving keyed tweens (performance.now),
 * the easing tables used by the configurator, and a "latest request wins" queue for option changes.
 */

export type Ease = (t: number) => number

export const linear: Ease = (t) => t
export const outCubic: Ease = (t) => 1 - (1 - t) ** 3
export const inOutCubic: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const inOutQuart: Ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

/** CSS-style cubic-bezier(x1, y1, x2, y2), solved for x by bisection. */
function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3
  return (t) => {
    if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (at(x1, x2, mid) < t) lo = mid
      else hi = mid
    }
    return at(y1, y2, (lo + hi) / 2)
  }
}
export const tickerEase = bezier(0.6, 0, 0.2, 1)

/** Piecewise-linear lookup over evenly spaced samples. */
function table(samples: number[]): Ease {
  return (t) => {
    const x = Math.min(1, Math.max(0, t)) * (samples.length - 1)
    const i = Math.min(samples.length - 2, Math.floor(x))
    return samples[i] + (samples[i + 1] - samples[i]) * (x - i)
  }
}
/** Summary-panel wipe: gentle start, fast middle, long settle. Sampled every 10% of the duration. */
export const wipeCurve = table([0, 0.02, 0.09, 0.22, 0.42, 0.62, 0.77, 0.87, 0.94, 0.985, 1])
/** Hub-to-fullscreen iris radius: stays near the hub, then opens quickly. */
export const irisCurve = table([0, 0.012, 0.035, 0.065, 0.11, 0.18, 0.3, 0.5, 0.73, 0.91, 1])

/** Circle radius interpolated in log space, so the growth looks even at every size. */
export const logRadius = (from: number, to: number, t: number) => from * (to / from) ** t

interface Task {
  start: number
  duration: number
  update: (p: number) => void
  resolve: (finished: boolean) => void
}

const tasks = new Map<string, Task>()
let frame = 0
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function loop() {
  const now = performance.now()
  for (const [key, task] of [...tasks]) {
    if (tasks.get(key) !== task || now < task.start) continue
    const p = task.duration <= 0 ? 1 : Math.min(1, (now - task.start) / task.duration)
    task.update(p)
    if (p >= 1 && tasks.get(key) === task) {
      tasks.delete(key)
      task.resolve(true)
    }
  }
  frame = tasks.size ? requestAnimationFrame(loop) : 0
}

export function cancel(key: string) {
  const task = tasks.get(key)
  if (!task) return
  tasks.delete(key)
  task.resolve(false)
}

/** Starts (or replaces) the tween on `key`. Times are in seconds. Resolves false if replaced or cancelled. */
export function tween(
  key: string,
  { duration, delay = 0, ease = linear, update }: { duration: number; delay?: number; ease?: Ease; update?: (v: number) => void },
): Promise<boolean> {
  cancel(key)
  const scale = reduced() ? 1 : 1000
  return new Promise((resolve) => {
    tasks.set(key, {
      start: performance.now() + delay * scale,
      duration: duration * scale,
      update: (p) => update?.(ease(p)),
      resolve,
    })
    if (!frame) frame = requestAnimationFrame(loop)
  })
}

/** Runs one request at a time; while busy only the most recent request is remembered. */
export function latestWins<T>(run: (value: T) => Promise<unknown>) {
  let busy = false
  let next: { value: T } | null = null
  return async (value: T) => {
    if (busy) {
      next = { value }
      return
    }
    busy = true
    try {
      await run(value)
      while (next) {
        const queued: { value: T } = next
        next = null
        await run(queued.value)
      }
    } finally {
      busy = false
    }
  }
}
