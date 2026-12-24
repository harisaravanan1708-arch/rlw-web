import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, MessageCircle } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { partOf, type PartId, type Spec } from '../data/configurator'
import { CLIPS_FINISH, DEFAULT_FINISH, FINISHES, FRAME, HOTSPOTS, hotspotOf, type FinishId } from '../data/rlwHotspots'
import { gsap } from '../lib/motion'
import { useRlwMedia } from '../lib/useRlwMedia'
import { HoverMedia, type ClipPair } from './HoverMedia'
import { Turntable } from './Turntable'

export type Phase = 'overview' | 'entering' | 'detail' | 'returning'

const ASPECT = FRAME.width / FRAME.height
const ZOOM = 1.18
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

interface Props {
  spec: Spec
  /** The zone the page scroll is on (desktop). It previews like a hover. */
  focus: PartId | null
  detail: PartId | null
  onOpen: (id: PartId) => void
  onClose: () => void
  onEnquire: (id: PartId) => void
}

function useSmall() {
  const query = '(max-width: 639px)'
  const [small, setSmall] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setSmall(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return small
}

export function CarShowcase({ spec, focus, detail, onOpen, onClose, onEnquire }: Props) {
  const reduce = !!useReducedMotion()
  const small = useSmall()
  const media = useRlwMedia()
  const frame = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  const [hover, setHover] = useState<PartId | null>(null)
  const [phase, setPhase] = useState<Phase>('overview')
  const [shown, setShown] = useState<PartId | null>(null) // the job whose detail is on screen (kept during `returning`)
  const [finish, setFinish] = useState<FinishId>(DEFAULT_FINISH)
  const [neutral, setNeutral] = useState(true)
  const [swapping, setSwapping] = useState(false)

  // overview -> entering -> detail -> returning -> overview. The detail layer's own animation advances the last step of each pair.
  useEffect(() => {
    if (detail) {
      setShown(detail)
      setPhase((p) => (p === 'overview' || p === 'returning' ? 'entering' : p))
    } else {
      setPhase((p) => (p === 'entering' || p === 'detail' ? 'returning' : p))
    }
  }, [detail])

  const slots = useMemo(() => Object.fromEntries(HOTSPOTS.map((h) => [h.id, media.resolve(h)])), [media.ready]) // eslint-disable-line react-hooks/exhaustive-deps
  const clips = useMemo(() => {
    const out: Record<string, ClipPair | undefined> = {}
    HOTSPOTS.forEach((h) => {
      const s = slots[h.id]
      if (s?.forward && s.reverse) out[h.id] = { forward: s.forward, reverse: s.reverse }
    })
    return out
  }, [slots])

  // What the picture should show: the open job while entering or in detail, nothing while returning (so the reverse plays), else the pointer, else the scroll zone.
  const desired: PartId | null = phase === 'entering' || phase === 'detail' ? shown : phase === 'returning' ? null : hover ?? focus
  const clipsOn = !reduce && finish === CLIPS_FINISH
  const isNeutral = neutral && phase === 'overview'

  const openFrom = (id: PartId, el: HTMLElement | null) => {
    opener.current = el
    onOpen(id)
  }

  // The technical lines draw in once, staggered, when the stage first scrolls into view.
  useLayoutEffect(() => {
    const el = frame.current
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
      gsap.to(lines, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.14, delay: 0.2, onComplete: () => lines.forEach((l) => { l.style.strokeDasharray = 'none' }) })
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && (play(), io.disconnect()), { threshold: 0.2 })
    io.observe(el)
    return () => {
      io.disconnect()
      gsap.killTweensOf(callouts)
      gsap.set(callouts, { clearProps: 'opacity,transform' })
      gsap.set(root.querySelectorAll('[data-lead]'), { clearProps: 'opacity' })
    }
  }, [reduce, small])

  // Focus moves to Back when the detail opens and returns to the control that opened it.
  useEffect(() => {
    if (phase === 'entering') window.setTimeout(() => back.current?.focus({ preventScroll: true }), 30)
    if (phase === 'overview' && opener.current) {
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [phase])

  // A finish is only swapped from the neutral car; the new render is decoded first so the frame never shows a gap.
  const pickFinish = useCallback(async (id: FinishId) => {
    if (id === finish || !isNeutral || swapping) return
    setSwapping(true)
    const src = asset(FINISHES.find((f) => f.id === id)!.src)
    try {
      const im = new Image()
      im.src = src
      // Never leave the dock stuck: if the decode is slow or fails, the swap still happens after 1.5s.
      await Promise.race([im.decode(), new Promise((r) => window.setTimeout(r, 1500))])
    } catch {
      /* the swap still happens; the browser decodes it on paint */
    }
    setFinish(id)
    setSwapping(false)
  }, [finish, isNeutral, swapping])

  const detailSlot = shown ? slots[shown] : null
  const detailHot = shown ? hotspotOf(shown) : null
  const open = phase === 'entering' || phase === 'detail'
  const t = { duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] as const }
  const origin = detailHot ? `${detailHot.x}% ${detailHot.y}%` : '50% 50%'
  const to = (x: number, y: number) => ({ x: x * ASPECT, y })

  return (
    <div data-testid="car-stage" className="w-full">
      <div
        ref={frame}
        data-testid="car-frame"
        data-phase={phase}
        data-finish={finish}
        className="relative w-full overflow-hidden rounded-[1.75rem] border hairline bg-obsidian shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)]"
        style={{ aspectRatio: `${FRAME.width} / ${FRAME.height}` }}
      >
        {/* The base plane: everything positioned in percent of this one frame. */}
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: origin }}
          initial={false}
          animate={{ scale: open ? ZOOM : 1 }}
          transition={t}
          inert={phase !== 'overview'}
          aria-hidden={phase !== 'overview'}
        >
          <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 72%, rgba(255,255,255,0.10), transparent 70%), linear-gradient(180deg, #12151B 0%, #0A0C10 70%)' }} />
          <Turntable />
          <AnimatePresence initial={false}>
            <motion.img
              key={finish}
              src={asset(FINISHES.find((f) => f.id === finish)!.src)}
              alt={`Full ${FINISHES.find((f) => f.id === finish)!.label} car on the exhibition turntable`}
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full select-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.45 }}
            />
          </AnimatePresence>
          <HoverMedia clips={clips} desired={desired} hold={phase === 'entering'} enabled={clipsOn} onNeutral={setNeutral} />

          {/* Fallback preview: a soft spotlight where the job is, for hotspots without a clip. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: desired && !clips[desired] ? 1 : 0,
              background: desired ? `radial-gradient(ellipse 22% 30% at ${hotspotOf(desired).x}% ${hotspotOf(desired).y}%, rgba(255,255,255,0.20), transparent 72%)` : undefined,
            }}
          />

          <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${ASPECT * 100} 100`} preserveAspectRatio="none">
            {!small &&
              HOTSPOTS.map((h) => {
                const a = to(h.callout.x + 12, h.callout.edge === 'bottom' ? h.callout.y + 14 : h.callout.y)
                const b = to(h.x, h.y)
                const dim = desired && desired !== h.id
                return <line key={h.id} data-lead={h.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={desired === h.id ? '#D4AF4F' : 'rgba(197,155,56,0.55)'} strokeWidth={desired === h.id ? 1.2 : 0.8} vectorEffect="non-scaling-stroke" strokeLinecap="round" opacity={dim ? 0.15 : 1} style={{ transition: 'opacity .4s, stroke .4s' }} />
              })}
          </svg>

          {!small &&
            HOTSPOTS.map((h) => {
              const part = partOf(h.id)
              const active = desired === h.id
              const dim = desired && !active
              return (
                <button
                  key={h.id}
                  type="button"
                  data-callout={h.id}
                  onClick={(e) => openFrom(h.id, e.currentTarget)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(h.id)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setHover((v) => (v === h.id ? null : v))}
                  onFocus={() => setHover(h.id)}
                  onBlur={() => setHover((v) => (v === h.id ? null : v))}
                  aria-label={`${h.title}: view the work`}
                  className={`absolute flex flex-col justify-center rounded-xl border px-3 text-left transition-all duration-500 ${active ? 'border-gold bg-gold text-on-gold shadow-[0_0_40px_rgba(197,155,56,0.28)]' : 'hairline glass-dark text-white hover:border-gold/70'} ${dim ? 'opacity-35' : ''}`}
                  style={{ left: `${h.callout.x}%`, top: `${h.callout.y}%`, width: '24%', height: '14%' }}
                >
                  <span className={`flex items-center gap-2 font-display text-[0.58rem] font-medium uppercase tracking-[0.28em] ${active ? 'text-on-gold/70' : 'text-gold'}`}>
                    0{h.n}
                    {spec.parts[h.id].on && <Check size={11} strokeWidth={3} aria-label="In your spec" />}
                  </span>
                  <span className="mt-0.5 truncate font-heading text-[0.8rem] font-semibold leading-tight lg:text-sm">{h.label}</span>
                  <span className={`truncate text-[0.62rem] leading-tight lg:text-[0.7rem] ${active ? 'text-on-gold/75' : 'text-chrome/70'}`}>{part.note}</span>
                </button>
              )
            })}

          {HOTSPOTS.map((h) => {
            const active = desired === h.id
            return (
              <button
                key={h.id}
                type="button"
                data-hotspot={h.id}
                onClick={(e) => openFrom(h.id, e.currentTarget)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(h.id)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setHover((v) => (v === h.id ? null : v))}
                onFocus={() => setHover(h.id)}
                onBlur={() => setHover((v) => (v === h.id ? null : v))}
                aria-label={`${h.title}: view the work`}
                className="absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center transition-opacity duration-500"
                style={{ left: `${h.x}%`, top: `${h.y}%`, opacity: desired && !active ? 0.4 : 1 }}
              >
                {!active && !reduce && <span className="absolute h-7 w-7 animate-ping rounded-full bg-gold/40" />}
                <span className={`relative grid h-7 w-7 place-items-center rounded-full border font-display text-[11px] font-bold transition ${active ? 'scale-125 border-gold bg-gold text-on-gold' : spec.parts[h.id].on ? 'border-gold bg-gold/90 text-on-gold' : 'border-gold/70 bg-obsidian/70 text-white backdrop-blur'}`}>
                  {h.n}
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* The detail view grows out of the hotspot and covers the plane; the frame below is frozen until it does. */}
        {phase !== 'overview' && detailHot && detailSlot && (
          <motion.div
            key={detailHot.id}
            data-testid="detail-layer"
            data-slot={detailHot.image}
            data-slot-kind={detailSlot.kind}
            className="absolute inset-0 z-20 overflow-hidden bg-obsidian"
            initial={{ clipPath: `circle(0% at ${detailHot.x}% ${detailHot.y}%)`, opacity: reduce ? 1 : 0.4 }}
            animate={open ? { clipPath: `circle(150% at ${detailHot.x}% ${detailHot.y}%)`, opacity: 1 } : { clipPath: `circle(0% at ${detailHot.x}% ${detailHot.y}%)`, opacity: reduce ? 0 : 0.4 }}
            transition={t}
            onAnimationComplete={() => setPhase((p) => (p === 'entering' && open ? 'detail' : p === 'returning' && !open ? 'overview' : p))}
          >
            {detailSlot.src ? (
              <motion.img
                src={detailSlot.src}
                alt={`${detailHot.title}: ${detailSlot.kind === 'rlw' ? 'RLW work' : 'reference photo'}`}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
                initial={false}
                animate={{ scale: open ? 1 : 1.08 }}
                transition={{ duration: reduce ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_40%,#1b2028,#0A0C10)]">
                <p className="font-display text-xs uppercase tracking-[0.3em] text-chrome/60">{detailSlot.note}</p>
              </div>
            )}
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,12,16,0.88)_0%,rgba(10,12,16,0.35)_55%,transparent_100%),linear-gradient(0deg,rgba(10,12,16,0.7),transparent_45%)]" />
            <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-7">
              <button ref={back} type="button" onClick={onClose} data-testid="detail-back" className="glass-dark inline-flex w-fit items-center gap-2 rounded-full border hairline px-3 py-1.5 font-display text-[0.62rem] sm:px-4 sm:py-2 sm:text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-gold hover:text-on-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <ArrowLeft size={14} /> Back<span className="hidden sm:inline"> to full car</span>
              </button>
              <div className="max-w-[34rem]">
                <p className="eyebrow hidden sm:block">0{detailHot.n} / 0{HOTSPOTS.length}</p>
                <h3 className="mt-1.5 text-[clamp(1.1rem,3.2vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.02em] text-white">{detailHot.title}</h3>
                <p className="mt-2 hidden text-[0.8rem] leading-relaxed text-chrome/90 sm:block sm:text-sm">{detailHot.description}</p>
                {detailSlot.note && <p data-testid="detail-note" className="mt-1 font-display text-[0.6rem] uppercase tracking-[0.26em] text-chrome/60">{detailSlot.note}</p>}
                <button type="button" onClick={() => onEnquire(detailHot.id)} data-testid="detail-enquire" className="mt-2 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 font-display text-[0.7rem] font-bold uppercase tracking-[0.2em] text-on-gold transition hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:mt-4">
                  <MessageCircle size={14} /> Enquire for this Work
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* The finish dock lives below the frame so it never covers the car. */}
      <div data-testid="finish-dock" className="mt-3 grid gap-2 text-chrome sm:flex sm:flex-wrap sm:items-center sm:gap-x-4">
        <span className="font-display text-[0.62rem] uppercase tracking-[0.28em] text-chrome/70">Studio car finish</span>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Car finish">
          {FINISHES.map((f) => (
            <button
              key={f.id}
              type="button"
              data-finish-option={f.id}
              aria-pressed={finish === f.id}
              disabled={!isNeutral || swapping}
              onClick={() => pickFinish(f.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-[12px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 ${finish === f.id ? 'border-gold bg-gold-soft text-white' : 'hairline hover:border-gold/60'}`}
            >
              <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ background: f.swatch }} />
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[0.66rem] text-chrome/55">{isNeutral ? 'Preview only: your interior spec is set on the right.' : 'Return to the full car to change the finish.'}</span>
      </div>
    </div>
  )
}
