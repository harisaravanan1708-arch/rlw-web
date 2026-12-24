export type Kind = 'forward' | 'reverse'

/**
 * Decides which clip plays next. It tracks the settled pose (where the picture really is) separately from the
 * desired target (where the pointer wants it), and only ever runs one clip at a time:
 *  - a forward clip always runs to its end before anything reverses;
 *  - a reverse clip always runs to its end before another pose starts.
 * So a fast pointer sweep across several hotspots plays one clean forward/reverse pair at a time and never overlaps.
 */
export class PoseController<T> {
  settled: T | null = null
  desired: T | null = null
  busy = false
  frozen = false
  /** Plays a clip and calls `done` once it has fully ended (or could not play). */
  private readonly run: (kind: Kind, id: T, done: () => void) => void
  constructor(run: (kind: Kind, id: T, done: () => void) => void) {
    this.run = run
  }

  setDesired(id: T | null) {
    this.desired = id
    this.drive()
  }

  /** While frozen no new clip starts; a running one is left to finish. */
  setFrozen(frozen: boolean) {
    this.frozen = frozen
    this.drive()
  }

  get neutral() {
    return this.settled === null && !this.busy
  }

  private drive() {
    if (this.busy || this.frozen || this.settled === this.desired) return
    this.busy = true
    if (this.settled !== null) {
      const id = this.settled
      this.run('reverse', id, () => {
        this.settled = null
        this.busy = false
        this.drive()
      })
    } else {
      const id = this.desired as T
      this.run('forward', id, () => {
        this.settled = id
        this.busy = false
        this.drive()
      })
    }
  }
}
