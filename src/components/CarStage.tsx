import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { partOf, type PartId, type Spec } from '../data/configurator'
import { CAR_ASPECT, CAR_CENTRE, CUTAWAY_PARTS, HERO_CAR, ZONES, type Zone } from '../data/showroomMedia'
import { gsap } from '../lib/motion'
import { Turntable } from './Turntable'

const ZOOM = 1.55
const TARGET = { x: 50, y: 46 }

function useGeometry() {
  const query = '(max-width: 639px)'
  const [small, setSmall] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setSmall(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return small ? { small, aspect: 1.7, scale: 1.08 } : { small, aspect: 1.7, scale: 1 }
}

interface Props {
  spec: Spec
  focus: PartId | null
  onFocus: (id: PartId | null) => void
}

export function CarStage({ spec, focus, onFocus }: Props) {
  const reduce = useReducedMotion()
  const g = useGeometry()
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)

  // Fractions of the car image -> percent of the stage.
  const toStage = (u: number, v: number) => ({
    x: 50 + (u - CAR_CENTRE.u) * 100 * g.scale,
    y: 50 + (v - CAR_CENTRE.v) * 100 * g.scale * (g.aspect / CAR_ASPECT),
  })
  const box = { w: 100 * g.scale, h: 100 * g.scale * (g.aspect / CAR_ASPECT) }
  const origin = { x: 50 - CAR_CENTRE.u * box.w, y: 50 - CAR_CENTRE.v * box.h }

  const zones = useMemo(() => ZONES.map((z) => ({ ...z, at: toStage(z.u, z.v) })), [g.aspect, g.scale]) // eslint-disable-line react-hooks/exhaustive-deps
  const focused = zones.find((z) => z.id === focus) ?? null

  // Camera: a transform on the world layer that brings the focused zone to the target point.
  const cam = focused ? { s: ZOOM, x: TARGET.x - ZOOM * focused.at.x, y: TARGET.y - ZOOM * focused.at.y } : { s: 1, x: 0, y: 0 }
  const pinAt = (z: (typeof zones)[number]) => (focused ? { x: cam.x + cam.s * z.at.x, y: cam.y + cam.s * z.at.y } : z.at)
  const move = { duration: reduce ? 0 : 1, ease: [0.22, 1, 0.36, 1] as const }

  // Technical lines draw in once, staggered, when the stage first scrolls into view.
  useLayoutEffect(() => {
    const el = stage.current
    const root = svg.current
    if (!el || !root || reduce) return
    const callouts = el.querySelectorAll<HTMLElement>('[data-callout]')
    gsap.set(callouts, { opacity: 0, y: 10 })
    gsap.set(root.querySelectorAll('[data-lead]'), { opacity: 0 })
    let played = false
    const play = () => {
      if (played) return
      played = true
      const lines = root.querySelectorAll<SVGLineElement>('[data-lead]')
      lines.forEach((l) => {
        const len = l.getTotalLength()
        l.style.strokeDasharray = `${len}`
        l.style.strokeDashoffset = `${len}`
      })
      gsap.set(lines, { opacity: 1 })
      gsap.to(callouts, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out', clearProps: 'opacity,transform' })
      gsap.to(lines, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: 'power2.out',
        stagger: 0.14,
        delay: 0.2,
        onComplete: () => lines.forEach((l) => { l.style.strokeDasharray = 'none' }),
      })
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && (play(), io.disconnect()), { threshold: 0.2 })
    io.observe(el)
    return () => {
      io.disconnect()
      gsap.killTweensOf(callouts)
      gsap.set(callouts, { clearProps: 'opacity,transform' })
      gsap.set(root.querySelectorAll('[data-lead]'), { clearProps: 'opacity' })
    }
  }, [reduce, g.small])

  return (
    <div
      ref={stage}
      data-testid="car-stage"
      className="relative w-full overflow-hidden rounded-[1.75rem] border hairline bg-obsidian shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)]"
      style={{ aspectRatio: g.aspect }}
    >
      {/* Spotlight on the platform. */}
      <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 72%, rgba(255,255,255,0.10), transparent 70%), linear-gradient(180deg, #12151a 0%, #0b0d10 70%)' }} />

      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: '0 0' }}
        initial={false}
        animate={{ x: `${cam.x}%`, y: `${cam.y}%`, scale: cam.s }}
        transition={move}
      >
        <div className="absolute" style={{ left: `${origin.x}%`, top: `${origin.y}%`, width: `${box.w}%`, height: `${box.h}%` }}>
          <Turntable />
          <img src={HERO_CAR.src} alt="Full car on the exhibition turntable" draggable={false} decoding="async" className={`absolute inset-0 h-full w-full select-none object-contain ${HERO_CAR.blend ? 'mix-blend-screen' : ''}`} />
          <AnimatePresence>
            {focus && CUTAWAY_PARTS[focus] && (
              <motion.img
                key={focus}
                src={CUTAWAY_PARTS[focus]}
                alt={`${partOf(focus).short} cutaway`}
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain"
                initial={{ clipPath: `circle(0% at ${focused ? 50 : 50}% 40%)`, opacity: 0 }}
                animate={{ clipPath: 'circle(150% at 50% 40%)', opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Dim everything but the focused zone. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: focused ? 1 : 0 }}
        transition={{ duration: 0.7 }}
        style={{ background: `radial-gradient(ellipse 30% 42% at ${TARGET.x}% ${TARGET.y}%, transparent 0%, transparent 35%, rgba(11,13,16,0.72) 100%)` }}
      />

      {/* Technical leader lines, in a viewBox that matches the stage so strokes stay hairline-thin. */}
      <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${g.aspect * 100} 100`} preserveAspectRatio="none">
        {!g.small &&
          zones.map((z) => {
            const to = pinAt(z)
            const from = labelAnchor(z, g.aspect)
            const dim = focus && focus !== z.id
            return (
              <motion.line
                key={z.id}
                data-lead={z.id}
                initial={false}
                animate={{ x1: from.x * g.aspect, y1: from.y, x2: to.x * g.aspect, y2: to.y, opacity: dim ? 0.12 : 1 }}
                transition={move}
                stroke={focus === z.id ? '#ffffff' : '#C8CDD4'}
                strokeWidth={focus === z.id ? 0.34 : 0.22}
                strokeLinecap="round"
              />
            )
          })}
      </svg>

      {/* Callout cards (desktop). */}
      {!g.small &&
        zones.map((z, i) => {
          const part = partOf(z.id)
          const active = focus === z.id
          const dim = focus && !active
          const on = spec.parts[z.id].on
          return (
            <button
              key={z.id}
              type="button"
              data-callout={z.id}
              onClick={() => onFocus(active ? null : z.id)}
              aria-pressed={active}
              aria-label={`${part.label}: ${active ? 'close focus' : 'focus'}`}
              className={`absolute flex flex-col justify-center rounded-xl border px-3 text-left transition-all duration-500 ${active ? 'border-white bg-white text-ink shadow-[0_0_40px_rgba(255,255,255,0.25)]' : 'hairline glass-dark text-white hover:border-chrome/70'} ${dim ? 'opacity-35' : ''}`}
              style={{ left: `${z.label.x}%`, top: `${z.label.y}%`, width: '26%', height: '14.5%' }}
            >
              <span className={`flex items-center gap-2 font-display text-[0.58rem] font-medium uppercase tracking-[0.28em] ${active ? 'text-ink-soft' : 'text-chrome'}`}>
                0{i + 1}
                {on && <Check size={11} strokeWidth={3} aria-label="In your spec" />}
              </span>
              <span className="mt-0.5 truncate font-display text-[0.8rem] font-semibold leading-tight lg:text-sm">{part.short}</span>
              <span className={`truncate text-[0.62rem] leading-tight lg:text-[0.7rem] ${active ? 'text-ink-soft' : 'text-chrome/70'}`}>{part.note}</span>
            </button>
          )
        })}

      {/* Pins on the car. */}
      {zones.map((z, i) => {
        const at = pinAt(z)
        const active = focus === z.id
        const on = spec.parts[z.id].on
        return (
          <motion.button
            key={z.id}
            type="button"
            data-hotspot={z.id}
            onClick={() => onFocus(active ? null : z.id)}
            aria-pressed={active}
            aria-label={`${partOf(z.id).short}: ${active ? 'close focus' : 'focus'}`}
            initial={false}
            animate={{ left: `${at.x}%`, top: `${at.y}%`, opacity: focus && !active ? 0.4 : 1 }}
            transition={move}
            className="absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            {!active && <span className="absolute h-6 w-6 animate-ping rounded-full bg-white/40" />}
            <span className={`relative grid h-6 w-6 place-items-center rounded-full border font-display text-[0.62rem] font-bold transition ${active ? 'scale-125 border-white bg-white text-ink' : on ? 'border-white bg-white/90 text-ink' : 'border-chrome bg-obsidian/70 text-white backdrop-blur'}`}>
              {i + 1}
            </span>
          </motion.button>
        )
      })}

      <p className="pointer-events-none absolute bottom-2.5 right-4 hidden font-display text-[0.58rem] uppercase tracking-[0.3em] text-chrome/50 xl:block">Exhibition turntable · RLW studio</p>
    </div>
  )
}

/** The point on a callout card where its leader line starts, in stage percent. */
function labelAnchor(z: Zone, aspect: number) {
  void aspect
  return { x: z.label.x + 13, y: z.label.edge === 'bottom' ? z.label.y + 14.5 : z.label.y }
}

