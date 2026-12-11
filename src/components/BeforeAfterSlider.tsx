import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import { MoveHorizontal } from 'lucide-react'
import { clamp, fadeUp, inViewOnce, stagger } from '../lib/motion'
import { SmartImage } from './SmartImage'
import { InteriorIllustration } from './StudioIllustrations'

const HOTSPOTS = [
  {
    id: 'foam',
    x: 72,
    y: 58,
    title: 'High-density foam',
    body: 'Bolsters re-cored with high-density foam so the seat keeps its shape and support.',
  },
  {
    id: 'stitch',
    x: 84,
    y: 38,
    title: 'UV-resistant double stitching',
    body: 'Bonded, UV-stable thread on double-needle seams that resists fading and fraying in the sun.',
  },
  {
    id: 'floor',
    x: 62,
    y: 90,
    title: 'Waterproof 7D flooring',
    body: 'An edge-to-edge diamond-quilt liner that seals out spills, mud and moisture.',
  },
] as const

export function BeforeAfterSlider() {
  const reduced = !!useReducedMotion()
  const frame = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const pos = useMotionValue(50)
  const [posState, setPosState] = useState(50)
  const [openSpot, setOpenSpot] = useState<string | null>(null)
  const inView = useInView(frame, inViewOnce)

  useMotionValueEvent(pos, 'change', (v) => setPosState(Math.round(v)))
  const clip = useTransform(pos, (v) => `inset(0 0 0 ${v}%)`)
  const left = useTransform(pos, (v) => `${v}%`)

  // One-time guided sweep so visitors see it's interactive.
  useEffect(() => {
    if (!inView || reduced) return
    const controls = animate(pos, [50, 22, 64, 42], { duration: 2.4, ease: 'easeInOut', delay: 0.3 })
    return () => controls.stop()
  }, [inView, reduced, pos])

  const setFromClientX = useCallback(
    (clientX: number) => {
      const r = frame.current?.getBoundingClientRect()
      if (!r) return
      pos.stop()
      pos.set(clamp(((clientX - r.left) / r.width) * 100, 2, 98))
    },
    [pos],
  )

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-hotspot]')) return
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    setFromClientX(e.clientX)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromClientX(e.clientX)
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 3
    if (e.key === 'ArrowLeft') pos.set(clamp(pos.get() - step, 2, 98))
    else if (e.key === 'ArrowRight') pos.set(clamp(pos.get() + step, 2, 98))
    else if (e.key === 'Home') pos.set(2)
    else if (e.key === 'End') pos.set(98)
    else return
    e.preventDefault()
  }

  return (
    <section id="before-after" className="relative bg-obsidian py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <motion.p variants={fadeUp} className="hud text-copper-ink">
              03 — Before / After
            </motion.p>
            <motion.h2 variants={fadeUp} className="display mt-5 max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] text-ink">
              From factory stock to <span className="text-copper-ink">signature</span>.
            </motion.h2>
          </div>
          <motion.p variants={fadeUp} className="max-w-sm text-[15px] leading-relaxed text-muted">
            Drag across the cabin to compare. Tap the pins to see what changes beneath the surface.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={inViewOnce}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
        >
          <div
            ref={frame}
            data-cursor="COMPARE"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative aspect-[4/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[4px] ring-1 ring-ink/10 sm:aspect-[16/10]"
          >
            {/* BEFORE */}
            <SmartImage
              src="/images/before-stock.jpg"
              alt="Factory stock car interior with standard fabric seats"
              fallback={<InteriorIllustration variant="stock" className="h-full w-full" />}
              className="absolute inset-0"
              imgClassName="grayscale-[35%] contrast-[0.95]"
            />
            {/* AFTER (clipped) */}
            <motion.div style={{ clipPath: clip }} className="absolute inset-0">
              <SmartImage
                src="/images/after-custom.jpg"
                alt="Raja Lining Works bespoke quilted leather car interior"
                fallback={<InteriorIllustration variant="custom" className="h-full w-full" />}
                className="absolute inset-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_40%,rgba(184,121,72,0.18),transparent_70%)]" />
            </motion.div>

            {/* labels */}
            <div className="glass hud pointer-events-none absolute left-3 top-3 z-10 rounded-full px-3 py-1.5 text-[10px] text-ink sm:left-4 sm:top-4">
              <span className="sm:hidden">Factory Stock</span>
              <span className="hidden sm:inline">Factory Stock Interior</span>
            </div>
            <div className="hud pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-crimson px-3 py-1.5 text-[10px] font-semibold text-white sm:right-4 sm:top-4">
              <span className="sm:hidden">RLW Signature</span>
              <span className="hidden sm:inline">RLW Signature Custom Lining</span>
            </div>

            {/* hotspots, visible only once revealed on the "after" side */}
            {HOTSPOTS.map((h) => {
              const revealed = h.x > posState + 2
              const open = openSpot === h.id
              return (
                <div
                  key={h.id}
                  data-hotspot
                  className={`absolute z-20 transition-opacity duration-300 ${revealed ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                >
                  <button
                    onClick={() => setOpenSpot(open ? null : h.id)}
                    onMouseEnter={() => setOpenSpot(h.id)}
                    onMouseLeave={() => setOpenSpot((s) => (s === h.id ? null : s))}
                    aria-expanded={open}
                    aria-label={h.title}
                    tabIndex={revealed ? 0 : -1}
                    className="relative -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="absolute inset-0 animate-hotspot rounded-full bg-copper" />
                    <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-copper-light bg-obsidian/80 backdrop-blur">
                      <span className="h-2 w-2 rounded-full bg-copper-light" />
                    </span>
                  </button>
                  <AnimatePresence>
                    {open && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className={`glass absolute w-[230px] rounded-2xl p-4 ${
                          h.y > 70 ? 'bottom-6' : 'top-6'
                        } ${h.x > 70 ? 'right-0' : '-left-4'}`}
                      >
                        <p className="hud text-[10px] text-copper-ink">Spec detail</p>
                        <p className="mt-1 font-display text-[16px] font-semibold tracking-[-0.02em] text-ink">{h.title}</p>
                        <p className="mt-1 text-[13px] leading-relaxed text-muted">{h.body}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}

            {/* handle */}
            <motion.div style={{ left }} className="pointer-events-none absolute inset-y-0 z-10 w-0">
              <div className="absolute inset-y-0 -left-px w-[2px] bg-gradient-to-b from-copper-light via-copper to-copper-light shadow-[0_0_20px_rgba(184,121,72,0.8)]" />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Before and after comparison"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={posState}
                aria-valuetext={`${posState}% factory stock, ${100 - posState}% RLW custom`}
                onKeyDown={onKey}
                className="pointer-events-auto absolute top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-copper/60 bg-obsidian/70 text-copper-ink shadow-[0_10px_40px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl"
              >
                <MoveHorizontal className="h-5 w-5" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
