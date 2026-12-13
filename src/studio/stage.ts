/**
 * The choreography. React owns which stage and options are selected; this class owns every animated style
 * and writes it straight to the DOM from the rAF engine, so nothing re-renders per frame.
 */
import { cancel, inOutCubic, inOutQuart, irisCurve, latestWins, logRadius, outCubic, tickerEase, tween, wipeCurve } from './engine'
import { computeLayout, coverRadius, SIDE, ZOOM_GAIN, type Layout } from './geometry'

/** 0 Exterior Tone · 1 Cabin & Kits · 2 Craft Compare · 3 Book Studio */
export type Step = 0 | 1 | 2 | 3

export class Stage {
  private layout: Layout = computeLayout(window.innerWidth, window.innerHeight)
  private zoom = 0
  private push = 0
  private iris = 0
  private compare = 0
  private panel = 0
  private step: Step = 0
  private paint = 0
  private pack = 0
  private closeUp = false
  private root: HTMLElement

  private requestPaint = latestWins((i: number) => this.reveal('paint', '.paint', i, this.layout.vw / 2, this.layout.carCY, 0.55))
  private requestPack = latestWins((i: number) => this.revealCabin(i))

  constructor(root: HTMLElement) {
    this.root = root
    this.resize()
    this.showOnly('.paint', 0)
    this.showOnly('.cabin', 0)
    window.addEventListener('resize', this.resize)
  }

  destroy() {
    window.removeEventListener('resize', this.resize)
    for (const key of ['zoom', 'push', 'iris', 'iris-delay', 'compare', 'panel', 'topcar', 'paint', 'cabin', 'ticker']) cancel(key)
  }

  private all = <T extends HTMLElement>(selector: string) => [...this.root.querySelectorAll<T>(selector)]
  private one = <T extends HTMLElement>(selector: string) => this.root.querySelector<T>(selector)!

  /* ------------------------------------------------------------ layout & camera */

  private resize = () => {
    const l = (this.layout = computeLayout(this.root.clientWidth, this.root.clientHeight))
    for (const car of this.all('.car')) {
      Object.assign(car.style, {
        left: `${l.vw / 2 - SIDE.cx * l.k}px`,
        top: `${l.carCY - SIDE.cy * l.k}px`,
        width: `${SIDE.width * l.k}px`,
        height: `${SIDE.height * l.k}px`,
      })
    }
    this.applyCamera()
    this.applyIris()
    this.applyCompare()
    this.moveTicker(false)
  }

  private get scale() {
    return 1 + ZOOM_GAIN * this.zoom + this.push
  }

  private applyCamera() {
    const { ox, oy } = this.layout
    const transform = `translate(${ox}px, ${oy}px) scale(${this.scale}) translate(${-ox}px, ${-oy}px)`
    for (const world of this.all('.world')) world.style.transform = transform
  }

  /** Where the front hub is on screen right now. */
  private liveHub() {
    const { ox, oy, hx, hy } = this.layout
    return { x: ox + this.scale * (hx - ox), y: oy + this.scale * (hy - oy) }
  }

  private applyIris() {
    const layer = this.one('#cabins')
    const frame = this.one('#frame')
    layer.style.visibility = this.iris <= 0 ? 'hidden' : 'visible'
    const { x, y } = this.liveHub()
    const radius = irisCurve(this.iris) * coverRadius(x, y, this.layout.vw, this.layout.vh)
    layer.style.clipPath = this.iris >= 1 ? 'none' : `circle(${radius}px at ${x}px ${y}px)`
    frame.style.transformOrigin = `${x}px ${y}px`
    // settles from 3.0× to 1.0×
    frame.style.transform = `scale(${1 + 2 * (1 - outCubic(this.iris))})`
  }

  private applyCompare() {
    const layer = this.one('#compare')
    const p = this.compare
    const { vw, vh } = this.layout
    layer.style.visibility = p <= 0 ? 'hidden' : 'visible'
    layer.style.clipPath = p >= 1 ? 'none' : `circle(${logRadius(6, coverRadius(vw / 2, vh / 2, vw, vh), p)}px at 50% 50%)`
  }

  private applyPanel(leaving: boolean) {
    const panel = this.one('#finish')
    const p = this.panel
    panel.style.visibility = p <= 0 ? 'hidden' : 'visible'
    // Arriving: wipes in from the right. Leaving: the stage wipes back in from the right.
    panel.style.clipPath = leaving ? `inset(0 ${(1 - p) * 100}% 0 0)` : `inset(0 0 0 ${(1 - p) * 100}%)`
  }

  /* ------------------------------------------------------------ stages */

  setStep(next: Step) {
    const from = this.step
    if (next === from) return
    this.step = next
    cancel('iris-delay')

    if (next === 3) {
      const car = this.one('#topcar')
      const start = this.panel
      void tween('panel', { duration: 1.4, update: (t) => ((this.panel = start + (1 - start) * wipeCurve(t)), this.applyPanel(false)) })
      void tween('topcar', { duration: 1.8, ease: outCubic, update: (t) => (car.style.transform = `translateX(${-120 * (1 - t)}%)`) })
      return
    }

    if (from === 3) {
      // Put the destination scene in place behind the panel, then wipe the panel away.
      for (const key of ['zoom', 'push', 'iris', 'compare', 'topcar']) cancel(key)
      this.place(next)
      const start = this.panel
      void tween('panel', { duration: 1.4, update: (t) => ((this.panel = start * (1 - wipeCurve(t))), this.applyPanel(true)) })
      return
    }

    const compareFrom = this.compare
    const compareTo = next === 2 ? 1 : 0
    void tween('compare', {
      duration: 0.99,
      ease: inOutCubic,
      update: (t) => ((this.compare = compareFrom + (compareTo - compareFrom) * t), this.applyCompare()),
    }).then((finished) => {
      // Once the comparison covers the screen, settle the cabin behind it.
      if (finished && next === 2) this.place(2)
    })
    if (next === 2) return

    const [zoomFrom, pushFrom, irisFrom] = [this.zoom, this.push, this.iris]
    const zoomTo = next === 0 ? 0 : 1
    const pushTo = next === 0 ? 0 : 0.22
    void tween('zoom', {
      duration: 1.25,
      ease: inOutQuart,
      update: (t) => ((this.zoom = zoomFrom + (zoomTo - zoomFrom) * t), this.applyCamera(), this.applyIris()),
    })
    void tween('push', {
      duration: 1.3,
      ease: outCubic,
      update: (t) => ((this.push = pushFrom + (pushTo - pushFrom) * t), this.applyCamera(), this.applyIris()),
    })

    if (next === 1) {
      void tween('iris-delay', { duration: 0, delay: irisFrom > 0 ? 0 : 0.42 }).then((ok) => {
        if (ok) void tween('iris', { duration: 1.25, ease: inOutCubic, update: (t) => ((this.iris = irisFrom + (1 - irisFrom) * t), this.applyIris()) })
      })
    } else if (irisFrom > 0) {
      void tween('iris', { duration: 0.9, ease: inOutCubic, update: (t) => ((this.iris = irisFrom * (1 - t)), this.applyIris()) })
    } else {
      cancel('iris')
    }
  }

  /** Jumps the scene behind an overlay to a stage's resting state. */
  private place(step: Step) {
    this.zoom = step === 0 ? 0 : 1
    this.push = step === 0 ? 0 : 0.22
    this.iris = step === 0 ? 0 : 1
    this.compare = step === 2 ? 1 : 0
    this.applyCamera()
    this.applyIris()
    this.applyCompare()
  }

  /* ------------------------------------------------------------ options */

  setPaint(i: number) {
    if (i === this.paint) return
    this.paint = i
    this.moveTicker(true)
    void this.requestPaint(i)
  }

  setPackage(i: number) {
    if (i === this.pack && this.closeUp) return
    this.pack = i
    this.closeUp = true
    void this.requestPack(i)
  }

  private showOnly(selector: string, index: number) {
    this.all(selector).forEach((el, i) => {
      el.style.visibility = i === index ? 'inherit' : 'hidden'
      el.style.zIndex = i === index ? '1' : '0'
      el.style.clipPath = 'none'
    })
  }

  private async reveal(key: string, selector: string, index: number, x: number, y: number, duration: number) {
    const layer = this.all(selector)[index]
    if (layer.style.zIndex === '1') return
    const full = coverRadius(x, y, this.layout.vw, this.layout.vh)
    layer.style.zIndex = '2'
    layer.style.visibility = 'inherit'
    layer.style.clipPath = `circle(6px at ${x}px ${y}px)`
    await tween(key, {
      duration,
      ease: outCubic,
      update: (t) => (layer.style.clipPath = `circle(${logRadius(6, full, t)}px at ${x}px ${y}px)`),
    })
    this.showOnly(selector, index)
  }

  private async revealCabin(i: number) {
    // The incoming layer is already framed close-up: a hard cut that grows out of a centre dot.
    const layer = this.all('.cabin')[i]
    layer.classList.remove('is-close')
    void layer.offsetWidth // restart the drift animation
    layer.classList.add('is-close')
    await this.reveal('cabin', '.cabin', i, this.layout.vw / 2, this.layout.vh / 2, 0.99)
  }

  private moveTicker(animate: boolean) {
    const track = this.root.querySelector<HTMLElement>('#ticker-track')
    const item = track?.children[this.paint] as HTMLElement | undefined
    if (!track || !item) return
    const to = -(item.offsetLeft + item.offsetWidth / 2)
    const from = Number(track.dataset.x ?? to)
    const write = (x: number) => {
      track.dataset.x = String(x)
      track.style.transform = `translateX(${x}px)`
    }
    if (!animate) return write(to)
    void tween('ticker', { duration: 0.62, ease: tickerEase, update: (t) => write(from + (to - from) * t) })
  }
}
