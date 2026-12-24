import { animate, cubicBezier, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { HERO_CAR } from '../data/showroomMedia'
import { isRevealed, REVEAL_AT, triggerReveal } from '../lib/intro'
import { Logo } from './Logo'

const OUT = cubicBezier(0.22, 1, 0.36, 1)
const SHUTTER = cubicBezier(0.76, 0, 0.24, 1)
const MARK = `${import.meta.env.BASE_URL}rlw-mark.png`

/**
 * The showroom unveil, once per fresh page load (about 1.65s before it is removed; the hero finishes by about 2.3s):
 *  0.00-0.65s  the gold mark fades up in a warm halo; a gold-to-silver hairline draws and a counter runs 00 to 100
 *  0.65-1.05s  a bay-light sheen crosses the mark at 100; the counter and hairline lift away and the mark holds
 *  1.05-1.55s  two obsidian shutters part (the spotlight and rings are revealed)
 *  from 1.25s  the hero arrives (see Hero.tsx and Navbar.tsx)
 * Only transform, opacity and masks are animated. Scrolling is never locked. Skip jumps to the settled hero.
 * Reduced motion: no counter, no shutters, just a 200ms fade of the cover.
 */
export function Preloader() {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<'run' | 'skipped' | 'gone'>(() => (isRevealed() && !reduce ? 'gone' : 'run'))
  const counter = useRef<HTMLSpanElement>(null)
  const ran = useRef(false)

  // One clock drives every element, so a slow frame can never leave the counter, the sheen and the shutters out of step.
  const t = useMotionValue(0)
  const shutterTop = useTransform(t, [1.05, 1.55], ['0%', '-101%'], { ease: SHUTTER })
  const shutterBottom = useTransform(t, [1.05, 1.55], ['0%', '101%'], { ease: SHUTTER })
  const contentOpacity = useTransform(t, [0, 0.5, 1.05, 1.3], [0, 1, 1, 0])
  const markScale = useTransform(t, [0, 0.5], [0.94, 1], { ease: OUT })
  const haloOpacity = useTransform(t, [0, 0.65], [0, 1], { ease: OUT })
  const groupOpacity = useTransform(t, [0.15, 0.3, 0.7, 0.9], [0, 1, 1, 0])
  const groupY = useTransform(t, [0.7, 0.9], [0, -6])
  const hairline = useTransform(t, [0, 0.65], [0, 1], { ease: OUT })
  const sheenX = useTransform(t, [0.65, 1.05], ['-120%', '320%'], { ease: cubicBezier(0.4, 0, 0.2, 1) })
  const count = useTransform(t, [0, 0.65], [0, 100], { ease: OUT })
  useMotionValueEvent(count, 'change', (v) => counter.current && (counter.current.textContent = String(Math.round(v)).padStart(2, '0')))

  // Decode the mark and the hero car up front so nothing pops in when the shutters open.
  useEffect(() => {
    for (const src of [MARK, HERO_CAR.src]) {
      const im = new Image()
      im.src = src
      im.decode().catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'run') return
    if (reduce) {
      triggerReveal(true)
      const t = window.setTimeout(() => setPhase('gone'), 220)
      return () => window.clearTimeout(t)
    }
    if (ran.current) return
    ran.current = true
    const clock = animate(t, 1.7, {
      duration: 1.7,
      ease: 'linear',
      onUpdate: (v) => v >= REVEAL_AT && triggerReveal(false),
      onComplete: () => setPhase('gone'),
    })
    return () => {
      // StrictMode runs effects twice in development; the first run is cancelled and the second starts clean.
      clock.stop()
      ran.current = false
    }
  }, [reduce, phase, t])

  // If anything stalls, the page must still reveal.
  useEffect(() => {
    const t = window.setTimeout(() => { triggerReveal(false); setPhase('gone') }, 4500)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (phase !== 'skipped') return
    const t = window.setTimeout(() => setPhase('gone'), 220)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'gone') return null

  if (reduce) {
    return <motion.div data-testid="preloader" aria-hidden className="pointer-events-none fixed inset-0 z-[100] bg-obsidian" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.2 }} />
  }

  const skip = () => {
    triggerReveal(true)
    setPhase('skipped')
  }

  return (
    <motion.div
      data-testid="preloader"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'skipped' ? 0 : 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Shutters: two obsidian panels that part from the centre line. */}
      <motion.div aria-hidden className="absolute inset-x-0 top-0 h-1/2 border-b border-chrome/30 bg-obsidian will-change-transform" style={{ y: shutterTop }} />
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 border-t border-chrome/30 bg-obsidian will-change-transform" style={{ y: shutterBottom }} />

      {/* Mark, hairline, counter and caption. Gone just as the shutters part. */}
      <motion.div
        aria-hidden
        className="absolute inset-0 grid place-items-center"
        style={{ opacity: contentOpacity }}
      >
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(189,147,45,0.07), transparent 70%)' }} />
        <div className="relative flex flex-col items-center">
          <motion.div
            className="relative"
            style={{ scale: markScale }}
          >
            <motion.div
              className="absolute -inset-10 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(189,147,45,0.30), rgba(189,147,45,0) 68%)', filter: 'blur(10px)', opacity: haloOpacity }}
            />
            <Logo className="relative h-16 drop-shadow-[0_0_14px_rgba(189,147,45,0.35)] sm:h-20" />
            {/* The bay-light sheen: a highlight clipped to the mark's own shape, crossing once at 100. */}
            <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: `url(${MARK})`, maskImage: `url(${MARK})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }}>
              <motion.div
                className="absolute inset-y-0 w-2/5 will-change-transform"
                style={{ background: 'linear-gradient(100deg, transparent, rgba(255,246,214,0.95) 50%, transparent)', x: sheenX }}
              />
            </div>
          </motion.div>

          <motion.div
            className="mt-8 flex flex-col items-center gap-3"
            style={{ opacity: groupOpacity, y: groupY }}
          >
            <motion.div
              className="h-px w-44 origin-center sm:w-56"
              style={{ background: 'linear-gradient(90deg, rgba(189,147,45,0), #bd932d 30%, #d9dde3 70%, rgba(217,221,227,0))', scaleX: hairline }}
            />
            <span className="font-mono text-[0.78rem] font-medium tabular-nums tracking-[0.18em] text-chrome">
              <span ref={counter}>00</span>
            </span>
            <span className="font-display text-[0.58rem] font-medium uppercase tracking-[0.28em] text-chrome/60 sm:text-[0.62rem]">Raja Lining Works · Tamil Nadu</span>
          </motion.div>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={skip}
        data-testid="preloader-skip"
        className="glass-dark pointer-events-auto absolute right-4 inline-flex items-center gap-2 rounded-full border border-chrome/30 px-4 py-2 font-display text-[0.62rem] font-medium uppercase tracking-[0.18em] text-chrome transition hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6"
        style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))', touchAction: 'manipulation' }}
      >
        Skip <ArrowRight size={12} aria-hidden />
      </button>
    </motion.div>
  )
}
