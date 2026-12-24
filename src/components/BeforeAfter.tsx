import { motion } from 'framer-motion'
import { MoveHorizontal } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { TRANSFORMATIONS } from '../data/content'

const STOCK_LOOK = 'grayscale(0.85) contrast(0.8) brightness(0.85) sepia(0.25) blur(0.4px)'

export function BeforeAfter() {
  const [tab, setTab] = useState(0)
  const [pos, setPos] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const t = TRANSFORMATIONS[tab]

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }, [])

  return (
    <section id="transformations" className="on-dark bg-graphite py-10 md:py-14 lg:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Transformations</p>
          <h2 className="mt-3 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">Drag to see the difference.</h2>
        </div>

        <div role="tablist" aria-label="Transformation category" className="mx-auto mt-8 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-chrome/25 bg-white/5 p-1 no-scrollbar">
          {TRANSFORMATIONS.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={i === tab}
              type="button"
              onClick={() => { setTab(i); setPos(50) }}
              className="relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold"
            >
              {i === tab && <motion.span layoutId="ba-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className={`relative ${i === tab ? 'text-ink' : 'text-chrome'}`}>{x.tab}</span>
            </button>
          ))}
        </div>

        <div
          ref={box}
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          data-testid="ba-slider"
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX) }}
          onPointerMove={(e) => dragging.current && move(e.clientX)}
          onPointerUp={() => { dragging.current = false }}
          onPointerCancel={() => { dragging.current = false }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 4))
            if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 4))
            if (e.key === 'Home') setPos(0)
            if (e.key === 'End') setPos(100)
          }}
          className="relative mt-6 aspect-[4/3] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[1.75rem] border border-chrome/30 shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)] sm:aspect-[16/10]"
        >
          <img src={t.after} alt="After: RLW custom interior" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: t.afterPosition }} />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <img
              src={t.before}
              alt="Before: worn stock interior"
              draggable={false}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: t.beforePosition, filter: t.stockLook ? STOCK_LOOK : undefined }}
            />
          </div>

          <span className="glass-dark pointer-events-none absolute left-3 top-3 rounded-full px-3 py-1 font-display text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white">Stock</span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-gold px-3 py-1 font-display text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-on-gold">RLW</span>

          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold shadow-[0_0_0_1px_rgba(0,0,0,0.15)]" style={{ left: `${pos}%` }}>
            <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-on-gold shadow-lg">
              <MoveHorizontal size={18} aria-hidden />
            </span>
          </div>
        </div>

        <p className="mt-4 text-center text-sm text-chrome">{t.caption}</p>
        <p className="mt-1 text-center text-xs text-chrome/60">Reference imagery — swap in RLW job photos for real before-and-afters.{t.stockLook ? ' The “stock” side is a simulated faded look.' : ''}</p>
      </div>
    </section>
  )
}
