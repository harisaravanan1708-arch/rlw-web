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
import type { FinishId } from '../lib/brand'
import { SceneStage } from './canvas/SceneStage'
import { SeatIllustration } from './StudioIllustrations'
import { useDragYaw } from './useDragYaw'

const CHAPTERS = [
  { n: '01', title: 'Upholstery & Stitching', kicker: 'Seats · Bolsters · Floor pan' },
  { n: '02', title: 'Acoustic Damping', kicker: '4-door layer stack' },
  { n: '03', title: 'Roof & Cockpit Restoration', kicker: 'Headliner · Pillars · Dashboard' },
] as const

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
  const drag = useDragYaw()
  const [chapter, setChapter] = useState(0)
  const [sub, setSub] = useState<'roof' | 'cockpit'>('roof')
  const inView = useInView(ref, { margin: '200px 0px 200px 0px' })

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(p, 'change', (v) => {
    progress.current = v
    setChapter(v < 0.33 ? 0 : v < 0.67 ? 1 : 2)
    setSub(v < 0.88 ? 'roof' : 'cockpit')
  })

  const c1 = useChapter(p, [0, 0.28, 0.34], [1, 1, 0])
  const c2 = useChapter(p, [0.32, 0.38, 0.62, 0.68], [0, 1, 1, 0])
  const c3 = useChapter(p, [0.66, 0.72, 1], [0, 1, 1])

  const stitchA = useTransform(p, [0.0, 0.22], [0, 1])
  const stitchB = useTransform(p, [0.04, 0.26], [0, 1])
  const l1 = useTransform(p, [0.38, 0.43], [0, 1])
  const l2 = useTransform(p, [0.41, 0.46], [0, 1])
  const l3 = useTransform(p, [0.44, 0.49], [0, 1])
  const l4 = useTransform(p, [0.47, 0.52], [0, 1])
  const meter = useTransform(p, [0.38, 0.58], [1, 0.38])
  const rail = useTransform(p, [0, 1], [0, 1])

  const fallback = (
    <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[10vw]">
      <SeatIllustration className="h-[60vh] w-auto opacity-80" />
    </div>
  )

  return (
    <section id="build-story" ref={ref} className="relative h-[300vh] bg-studio" aria-label="Build story">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0" data-cursor="DRAG 3D" {...drag.handlers}>
          <SceneStage
            mode="story"
            finish={finish}
            progress={progress}
            dragYaw={drag.yaw}
            active={inView}
            reducedMotion={reduced}
            fallback={fallback}
          />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-studio via-studio/40 to-transparent lg:via-studio/10" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-studio to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-studio to-transparent" />

        {/* section label + chapter rail */}
        <div className="absolute inset-x-0 top-[92px] z-20 md:top-[108px]">
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 md:px-8">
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
        </div>

        {/* chapter copy */}
        <div className="absolute inset-x-0 bottom-6 z-20 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="relative min-h-[270px] lg:min-h-[420px] lg:w-[440px]">
              <motion.article style={c1} className="glass absolute inset-x-0 bottom-0 rounded-2xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                <ChapterHead i={0} />
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  Seats are stripped to the frame, bolsters re-foamed on high-density cores, then wrapped in tailored PU
                  leather. Seams follow every contour, then the floor pan gets laminated 7D lining.
                </p>
                <Spec items={['PU leather upholstery', 'HD bolster foam', '7D floor lining']} />
              </motion.article>

              <motion.article style={c2} className="glass absolute inset-x-0 bottom-0 rounded-2xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                <ChapterHead i={1} />
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  Each door is opened up and layered: butyl sheet on the skin, foam behind the card, then a leatherette
                  pad. Rattles are traced and silenced along the way.
                </p>
                <div className="mt-5 space-y-1.5">
                  <LayerRow mv={l4} tag="L4" name="Leatherette door pad insert" />
                  <LayerRow mv={l3} tag="L3" name="Acoustic foam decoupler" />
                  <LayerRow mv={l2} tag="L2" name="Butyl damping sheet" />
                  <LayerRow mv={l1} tag="L1" name="Door outer skin" />
                </div>
              </motion.article>

              <motion.article style={c3} className="glass absolute inset-x-0 bottom-0 rounded-2xl p-6 lg:bottom-auto lg:top-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                <ChapterHead i={2} />
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  The headliner is dropped and re-skinned with high-temp adhesive, pillars re-wrapped, beading re-seated.
                  Up front, the dash is UV-conditioned and the wheel hand-stitched.
                </p>
                <ul className="mt-5 border-t border-white/10">
                  {[
                    { id: 'roof', label: 'Roof liner · pillars · beading' },
                    { id: 'cockpit', label: 'Dashboard hood · steering wrap' },
                  ].map((r) => (
                    <li
                      key={r.id}
                      className={`flex items-center justify-between border-b border-white/10 py-2.5 text-[14px] transition-colors duration-500 ${
                        sub === r.id ? 'text-ink' : 'text-muted/60'
                      }`}
                    >
                      {r.label}
                      <span className={`h-1.5 w-1.5 rounded-full transition-colors ${sub === r.id ? 'bg-copper' : 'bg-white/15'}`} />
                    </li>
                  ))}
                </ul>
              </motion.article>
            </div>
          </div>
        </div>

        {/* desktop overlays */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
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
              { t: '78%', l: '26%', k: 'Floor', v: '7D laminated' },
            ].map((b, i) => (
              <StitchBadge key={b.k} p={p} start={0.04 + i * 0.05} {...b} />
            ))}
          </motion.div>

          <motion.div style={{ opacity: c2.opacity }} className="absolute bottom-[12%] right-[5vw] flex items-end gap-6">
            <div className="relative h-48 w-48">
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
              <p className="hud text-[10px] text-muted">Door resonance · illustrative</p>
              <div className="mt-3 flex h-24 items-end gap-1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <MeterBar key={i} i={i} meter={meter} />
                ))}
              </div>
              <div className="mt-2 flex justify-between">
                <span className="hud text-[9.5px] text-muted">Bare skin</span>
                <span className="hud text-[9.5px] text-[#7fe0c2]">Layered</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function ChapterHead({ i }: { i: number }) {
  const c = CHAPTERS[i]
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="hud text-copper">Chapter {c.n}</span>
        <span className="h-px w-8 bg-copper/50" />
        <span className="hud text-[10px] text-muted">{c.kicker}</span>
      </div>
      <h3 className="display mt-4 text-[clamp(1.8rem,3.4vw,3rem)] text-ink">{c.title}</h3>
    </>
  )
}

function Spec({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {items.map((b) => (
        <li key={b} className="hud rounded-full border border-copper/30 px-3 py-1.5 text-[10px] text-copper-light">
          {b}
        </li>
      ))}
    </ul>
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

function LayerRow({ mv, tag, name }: { mv: MotionValue<number>; tag: string; name: string }) {
  const x = useTransform(mv, [0, 1], [-16, 0])
  return (
    <motion.div style={{ opacity: mv, x }} className="flex items-center gap-3 border-b border-white/[0.07] py-2">
      <span className="hud rounded-sm bg-emerald-deep px-1.5 py-0.5 text-[10px] text-[#7fe0c2]">{tag}</span>
      <span className="text-[14px] font-medium text-ink">{name}</span>
    </motion.div>
  )
}

function MeterBar({ i, meter }: { i: number; meter: MotionValue<number> }) {
  const base = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + 0.6))
  const h = useTransform(meter, (m) => `${Math.max(8, base * m * 100)}%`)
  const bg = useTransform(meter, [1, 0.38], ['#B87948', '#1F6E5A'])
  return <motion.span style={{ height: h, background: bg }} className="flex-1 rounded-sm" />
}
