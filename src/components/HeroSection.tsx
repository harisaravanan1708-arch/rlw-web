import { useRef } from 'react'
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { FINISHES, FINISH_ORDER, type FinishId } from '../lib/brand'
import { EASE_OUT, SPRING_SOFT, hudPop, lineReveal, scrollToId, stagger } from '../lib/motion'
import { SceneStage } from './canvas/SceneStage'
import { SeatIllustration } from './StudioIllustrations'

const LINES = [
  ['Crafting', 'bespoke'],
  ['interiors.', null],
  ['Engineered for', null],
  ['every drive.', null],
] as const

interface HeroProps {
  finish: FinishId
  onFinish: (f: FinishId) => void
}

export function HeroSection({ finish, onFinish }: HeroProps) {
  const ref = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()
  const progress = useRef(0)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => (progress.current = v))

  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '-30%'])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const fallback = (
    <div className="absolute inset-0 flex items-end justify-center pb-[8vh] md:items-center md:justify-end md:pb-0 md:pr-[8vw]">
      <SeatIllustration className="h-[55vh] w-auto max-w-[90vw] opacity-90 md:h-[70vh]" />
    </div>
  )

  return (
    <section id="top" ref={ref} className="grain relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-obsidian">
      {/* backdrop */}
      <div aria-hidden className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_68%_55%,rgba(184,121,72,0.22),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_40%_at_85%_85%,rgba(31,110,90,0.22),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(70%_60%_at_60%_50%,black,transparent)]" />
      </div>

      {/* 3D stage */}
      <div className="absolute inset-0">
        <SceneStage mode="hero" finish={finish} progress={progress} active={inView} reducedMotion={reduced} fallback={fallback} />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />

      {/* Headline */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-start px-5 pt-[clamp(150px,22vh,230px)] md:justify-center md:px-8 md:pb-24 md:pt-20"
      >
        <motion.h1
          variants={stagger(0.11, 0.35)}
          initial="hidden"
          animate="show"
          className="display text-[clamp(2.5rem,5.4vw,5.6rem)] uppercase text-ink md:whitespace-nowrap"
        >
          {LINES.map(([a, b], i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]">
              <motion.span variants={lineReveal} className="block">
                {i === 3 ? <span className="bg-gradient-to-r from-copper-light via-copper to-copper-deep bg-clip-text text-transparent">{a}</span> : a}
                {b && <span className="text-copper"> {b}</span>}
              </motion.span>
            </span>
          ))}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.0, ease: EASE_OUT }}
          className="mt-6 hidden max-w-md text-[15px] leading-relaxed text-muted md:block"
        >
          Hand-patterned seat lining, custom upholstery, acoustic damping and 7D flooring, fitted with OEM precision in
          our studio.
        </motion.p>
      </motion.div>

      {/* HUD: telemetry pill */}
      <motion.div
        variants={hudPop}
        initial="hidden"
        animate="show"
        transition={{ ...SPRING_SOFT, delay: 0.9 }}
        className="glass hud absolute left-5 top-[92px] z-20 flex items-center gap-2 rounded-full px-3.5 py-2 text-[10.5px] text-ink md:left-8 md:top-[104px] md:text-[11px]"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-glow opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3fd1a6]" />
        </span>
        Studio Grade Fitment <span className="text-copper">•</span> OEM Precision
      </motion.div>

      {/* HUD: material configurator */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...SPRING_SOFT, delay: 1.15 }}
        className="glass absolute bottom-5 left-5 right-5 z-20 rounded-2xl p-4 sm:right-auto sm:w-[360px] md:bottom-8 md:left-8"
      >
        <div className="flex items-center justify-between">
          <p className="hud text-muted">Live Material Configurator</p>
          <p className="hud hidden text-copper sm:block">PBR · Nappa</p>
        </div>
        <div role="radiogroup" aria-label="Leather finish" className="mt-3 flex flex-wrap gap-2">
          {FINISH_ORDER.map((id) => {
            const f = FINISHES[id]
            const on = id === finish
            return (
              <button
                key={id}
                role="radio"
                aria-checked={on}
                onClick={() => onFinish(id)}
                className={`relative flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  on ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="finish-pill"
                    className="absolute inset-0 rounded-full bg-white/[0.07] ring-1 ring-copper/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span
                  className="relative h-3.5 w-3.5 rounded-full ring-1 ring-white/25"
                  style={{ background: `radial-gradient(circle at 35% 30%, ${f.stitch}, ${f.swatch} 55%, #000)` }}
                />
                <span className="relative">{f.label}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex items-center gap-3 border-t border-white/5 pt-3">
          <span className="hud text-[10px] text-muted">Stitch</span>
          <span className="h-px flex-1 stitch-border opacity-80" />
          <span className="hud text-[10px]" style={{ color: FINISHES[finish].stitch }}>
            {finish === 'obsidian' ? 'Copper' : finish === 'emerald' ? 'Sand' : 'Honey'} · 8 SPI
          </span>
        </div>
      </motion.div>

      {/* HUD: scroll cue */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        onClick={() => scrollToId('craft', reduced)}
        className="absolute bottom-8 right-8 z-20 hidden flex-col items-center gap-3 md:flex"
        aria-label="Scroll to the story"
      >
        <span className="hud text-[10px] text-muted [writing-mode:vertical-rl]">Scroll · The Build</span>
        <span className="relative h-20 w-px overflow-hidden bg-white/10">
          <span className="absolute inset-x-0 top-0 h-full animate-stitch-pulse bg-[repeating-linear-gradient(180deg,#B87948_0_5px,transparent_5px_9px)]" />
        </span>
      </motion.button>
    </section>
  )
}
