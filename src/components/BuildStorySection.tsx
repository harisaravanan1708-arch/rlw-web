import { useRef, useState } from 'react'
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { Lightbulb, Layers, Armchair, Check } from 'lucide-react'
import type { FinishId } from '../lib/brand'
import { SceneStage } from './canvas/SceneStage'
import { SeatIllustration } from './StudioIllustrations'

const CHAPTERS = [
  { n: '01', icon: Armchair, title: 'Precision Upholstery & Seat Lining' },
  { n: '02', icon: Layers, title: 'Acoustic Damping & 7D Luxury Flooring' },
  { n: '03', icon: Lightbulb, title: 'Ambient Cockpit & Custom Accessories' },
] as const

/** Shared fade / lift for a chapter window. */
function useChapter(p: MotionValue<number>, inputs: number[], outputs: number[]) {
  const opacity = useTransform(p, inputs, outputs)
  const y = useTransform(opacity, [0, 1], [28, 0])
  const pointerEvents = useTransform(opacity, (o) => (o > 0.6 ? 'auto' : 'none'))
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  return { opacity, y, pointerEvents, visibility }
}

export function BuildStorySection({ finish }: { finish: FinishId }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()
  const progress = useRef(0)
  const [chapter, setChapter] = useState(0)
  const [glow, setGlow] = useState({ copper: true, emerald: true })
  const inView = useInView(ref, { margin: '200px 0px 200px 0px' })

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(p, 'change', (v) => {
    progress.current = v
    setChapter(v < 0.32 ? 0 : v < 0.65 ? 1 : 2)
  })

  const c1 = useChapter(p, [0, 0.26, 0.32], [1, 1, 0])
  const c2 = useChapter(p, [0.3, 0.37, 0.6, 0.66], [0, 1, 1, 0])
  const c3 = useChapter(p, [0.63, 0.7, 1], [0, 1, 1])

  // Chapter 01 — stitch drawing
  const stitchA = useTransform(p, [0.0, 0.22], [0, 1])
  const stitchB = useTransform(p, [0.04, 0.26], [0, 1])
  // Chapter 02 — layered callouts + meter
  const l1 = useTransform(p, [0.36, 0.42], [0, 1])
  const l2 = useTransform(p, [0.4, 0.46], [0, 1])
  const l3 = useTransform(p, [0.44, 0.5], [0, 1])
  const meter = useTransform(p, [0.36, 0.56], [1, 0.38])
  // Overall rail
  const rail = useTransform(p, [0, 1], [0, 1])

  const fallback = (
    <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[10vw]">
      <SeatIllustration className="h-[60vh] w-auto opacity-80" />
    </div>
  )

  return (
    <section id="build-story" ref={ref} className="relative h-[300vh] bg-studio" aria-label="Build story">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* stage backdrop */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_60%_at_65%_50%,rgba(184,121,72,0.16),transparent_70%)]" />
        <motion.div
          aria-hidden
          style={{ opacity: c3.opacity }}
          className="absolute inset-0 bg-[radial-gradient(45%_50%_at_60%_60%,rgba(31,110,90,0.25),transparent_70%)]"
        />

        <div className="absolute inset-0">
          <SceneStage
            mode="story"
            finish={finish}
            progress={progress}
            active={inView}
            reducedMotion={reduced}
            glow={glow}
            fallback={fallback}
          />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-studio via-studio/40 to-transparent lg:via-studio/10" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-studio to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-studio to-transparent" />

        {/* Section label + chapter rail */}
        <div className="absolute left-5 right-5 top-[92px] z-20 flex items-center gap-4 md:left-8 md:right-8 md:top-[108px]">
          <p className="hud shrink-0 text-copper">02 — Build Story</p>
          <div className="relative h-px flex-1 bg-white/10">
            <motion.div style={{ scaleX: rail }} className="absolute inset-0 origin-left bg-copper" />
          </div>
          <ol className="flex shrink-0 gap-1.5">
            {CHAPTERS.map((c, i) => (
              <li
                key={c.n}
                className={`hud rounded-full px-2.5 py-1 text-[10px] transition-colors duration-500 ${
                  chapter === i ? 'bg-copper text-obsidian' : 'text-muted ring-1 ring-white/10'
                }`}
                aria-current={chapter === i ? 'step' : undefined}
              >
                {c.n}
              </li>
            ))}
          </ol>
        </div>

        {/* ----- Chapter copy panels ----- */}
        <div className="absolute inset-x-5 bottom-6 z-20 md:inset-x-8 lg:bottom-auto lg:left-8 lg:right-auto lg:top-1/2 lg:w-[440px] lg:-translate-y-1/2">
          <div className="relative min-h-[260px] lg:min-h-[420px]">
            {/* 01 */}
            <motion.article style={c1} className="glass absolute inset-x-0 bottom-0 rounded-3xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <ChapterHead i={0} />
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Bolsters are re-foamed on high-density cores, then wrapped in hand-cut Nappa. Double-needle seams follow
                every contour, so the seat holds its shape mile after mile.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {['Abrasion-rated hide', 'UV-stable bonded thread', 'High-density foam core'].map((b) => (
                  <li key={b} className="hud flex items-center gap-1.5 rounded-full border border-copper/30 bg-copper/10 px-3 py-1.5 text-[10px] text-copper-light">
                    <Check className="h-3 w-3" /> {b}
                  </li>
                ))}
              </ul>
            </motion.article>

            {/* 02 */}
            <motion.article style={c2} className="glass absolute inset-x-0 bottom-0 rounded-3xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <ChapterHead i={1} />
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Under the carpet, a constrained-layer damper and closed-cell foam soak up road roar and panel drone. On
                top sits a waterproof 7D diamond-quilt liner, cut edge to edge.
              </p>
              <div className="mt-5 space-y-2">
                {[
                  { mv: l3, tag: 'L3', name: '7D diamond-quilt liner', spec: 'Waterproof · edge-sealed' },
                  { mv: l2, tag: 'L2', name: 'Closed-cell acoustic foam', spec: 'Thermal + airborne noise' },
                  { mv: l1, tag: 'L1', name: 'Butyl constrained-layer damper', spec: 'Panel vibration' },
                ].map((row) => (
                  <LayerRow key={row.tag} {...row} />
                ))}
              </div>
            </motion.article>

            {/* 03 */}
            <motion.article style={c3} className="glass absolute inset-x-0 bottom-0 rounded-3xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <ChapterHead i={2} />
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Warm copper and deep emerald light strips trace the door trims and console, with stitched wraps and
                bespoke accessories to match.
              </p>
              <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Ambient light toggles">
                <GlowToggle
                  label="Copper Trim"
                  color="#B87948"
                  on={glow.copper}
                  onClick={() => setGlow((g) => ({ ...g, copper: !g.copper }))}
                />
                <GlowToggle
                  label="Emerald Console"
                  color="#1F6E5A"
                  on={glow.emerald}
                  onClick={() => setGlow((g) => ({ ...g, emerald: !g.emerald }))}
                />
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
                {['Steering wraps', 'Door pad inserts', 'Gear & trim kits', 'Custom mats'].map((a) => (
                  <li key={a} className="hud text-[10px] text-muted">
                    + {a}
                  </li>
                ))}
              </ul>
            </motion.article>
          </div>
        </div>

        {/* ----- Right-side visual overlays (desktop) ----- */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
          {/* 01: animated double stitch + badges */}
          <motion.div style={{ opacity: c1.opacity }} className="absolute right-[2vw] top-[22%] h-[60%] w-[13vw]">
            <svg viewBox="0 0 170 500" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
              <defs>
                <mask id="stitch-mask-a">
                  <motion.path d="M40 470 C 60 300, 30 180, 120 40" stroke="#fff" strokeWidth="10" style={{ pathLength: stitchA }} />
                </mask>
                <mask id="stitch-mask-b">
                  <motion.path d="M70 470 C 90 300, 60 180, 150 40" stroke="#fff" strokeWidth="10" style={{ pathLength: stitchB }} />
                </mask>
              </defs>
              <path d="M40 470 C 60 300, 30 180, 120 40" stroke="#B87948" strokeOpacity="0.12" strokeWidth="2" />
              <path d="M70 470 C 90 300, 60 180, 150 40" stroke="#B87948" strokeOpacity="0.12" strokeWidth="2" />
              <path d="M40 470 C 60 300, 30 180, 120 40" stroke="#E7A06A" strokeWidth="3" strokeDasharray="10 7" strokeLinecap="round" mask="url(#stitch-mask-a)" />
              <path d="M70 470 C 90 300, 60 180, 150 40" stroke="#E7A06A" strokeWidth="3" strokeDasharray="10 7" strokeLinecap="round" mask="url(#stitch-mask-b)" />
            </svg>
            {[
              { t: '18%', l: '30%', k: 'Seam', v: 'Double-needle' },
              { t: '48%', l: '14%', k: 'Bolster', v: 'HD foam re-core' },
              { t: '78%', l: '26%', k: 'Thread', v: 'UV-stable · 8 SPI' },
            ].map((b, i) => (
              <StitchBadge key={b.k} p={p} start={0.04 + i * 0.05} {...b} />
            ))}
          </motion.div>

          {/* 02: sound-wave suppression rings + meter */}
          <motion.div style={{ opacity: c2.opacity }} className="absolute bottom-[12%] right-[6vw] flex items-end gap-6">
            <div className="relative h-52 w-52">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="absolute inset-0 animate-ring rounded-full border border-[#3fd1a6]/50"
                  style={{ animationDelay: `${i * 0.8}s` }}
                />
              ))}
              <span className="absolute inset-[38%] rounded-full bg-emerald-deep ring-1 ring-[#3fd1a6]/40" />
              <span className="hud absolute inset-0 flex items-center justify-center text-[10px] text-[#7fe0c2]">Damped</span>
            </div>
            <div className="glass w-56 rounded-2xl p-4">
              <p className="hud text-[10px] text-muted">Cabin noise · illustrative</p>
              <div className="mt-3 flex h-24 items-end gap-1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <MeterBar key={i} i={i} meter={meter} />
                ))}
              </div>
              <div className="mt-2 flex justify-between">
                <span className="hud text-[9.5px] text-muted">Stock</span>
                <span className="hud text-[9.5px] text-[#7fe0c2]">RLW damped</span>
              </div>
            </div>
          </motion.div>

          {/* 03: glow readout */}
          <motion.div style={{ opacity: c3.opacity }} className="absolute bottom-[14%] right-[6vw]">
            <div className="glass flex items-center gap-4 rounded-2xl px-5 py-4">
              <GlowDot on={glow.copper} color="#B87948" label="Copper" />
              <span className="h-8 w-px bg-white/10" />
              <GlowDot on={glow.emerald} color="#1F6E5A" label="Emerald" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function ChapterHead({ i }: { i: number }) {
  const c = CHAPTERS[i]
  const Icon = c.icon
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-copper/10 text-copper ring-1 ring-copper/30">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <span className="hud text-copper">Chapter {c.n}</span>
      </div>
      <h3 className="display mt-4 text-[clamp(1.7rem,3.2vw,2.8rem)] text-ink">{c.title}</h3>
    </>
  )
}

function StitchBadge({ p, start, t, l, k, v }: { p: MotionValue<number>; start: number; t: string; l: string; k: string; v: string }) {
  const opacity = useTransform(p, [start, start + 0.06], [0, 1])
  const x = useTransform(opacity, [0, 1], [12, 0])
  return (
    <motion.div style={{ opacity, x, top: t, left: l }} className="glass absolute whitespace-nowrap rounded-xl px-3 py-2">
      <p className="hud text-[9.5px] text-copper">{k}</p>
      <p className="text-[13px] font-semibold text-ink">{v}</p>
    </motion.div>
  )
}

function LayerRow({ mv, tag, name, spec }: { mv: MotionValue<number>; tag: string; name: string; spec: string }) {
  const x = useTransform(mv, [0, 1], [-16, 0])
  return (
    <motion.div
      style={{ opacity: mv, x }}
      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2"
    >
      <span className="hud rounded-md bg-emerald-deep px-1.5 py-0.5 text-[10px] text-[#7fe0c2]">{tag}</span>
      <span className="text-[13.5px] font-medium text-ink">{name}</span>
      <span className="hud ml-auto hidden text-[9.5px] text-muted sm:block">{spec}</span>
    </motion.div>
  )
}

function MeterBar({ i, meter }: { i: number; meter: MotionValue<number> }) {
  const base = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + 0.6))
  const h = useTransform(meter, (m) => `${Math.max(8, base * m * 100)}%`)
  const bg = useTransform(meter, [1, 0.38], ['#B87948', '#1F6E5A'])
  return <motion.span style={{ height: h, background: bg }} className="flex-1 rounded-sm" />
}

function GlowToggle({ label, color, on, onClick }: { label: string; color: string; on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-all ${
        on ? 'border-white/20 bg-white/[0.07] text-ink' : 'border-white/10 text-muted hover:text-ink'
      }`}
    >
      <span
        className="h-2.5 w-2.5 rounded-full transition-shadow duration-500"
        style={{ background: on ? color : '#3f3f46', boxShadow: on ? `0 0 14px 3px ${color}` : 'none' }}
      />
      {label}
      <span className="hud text-[9.5px] text-muted">{on ? 'On' : 'Off'}</span>
    </button>
  )
}

function GlowDot({ on, color, label }: { on: boolean; color: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="h-3 w-3 rounded-full transition-all duration-700"
        style={{ background: on ? color : '#27272a', boxShadow: on ? `0 0 24px 6px ${color}` : 'none' }}
      />
      <div>
        <p className="hud text-[9.5px] text-muted">{label} strip</p>
        <p className="font-display text-[15px] font-semibold text-ink">{on ? 'Illuminated' : 'Standby'}</p>
      </div>
    </div>
  )
}
