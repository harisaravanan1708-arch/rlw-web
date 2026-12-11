import { useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowRight, Check, Droplets, Gauge, Sun, VolumeX } from 'lucide-react'
import { PACKAGES, type PackageId } from '../lib/brand'
import { fadeUp, inViewOnce, stagger } from '../lib/motion'

function TiltCard({ children, featured = false }: { children: ReactNode; featured?: boolean }) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const rx = useSpring(0, { stiffness: 180, damping: 18 })
  const ry = useSpring(0, { stiffness: 180, damping: 18 })

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
    if (reduced || e.pointerType !== 'mouse') return
    ry.set((px - 0.5) * 12)
    rx.set((0.5 - py) * 10)
  }
  const onLeave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      className="group relative h-full rounded-[26px] p-px [--mx:50%] [--my:0%] [transform-style:preserve-3d]"
    >
      {/* copper spotlight border */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[26px] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--mx) var(--my), rgba(217,162,115,0.85), rgba(184,121,72,0.15) 40%, rgba(255,255,255,0.06) 70%)`,
        }}
      />
      <div
        className={`relative flex h-full flex-col overflow-hidden rounded-[25px] p-6 md:p-7 ${
          featured ? 'bg-[linear-gradient(160deg,#16201d_0%,#121316_55%)]' : 'bg-studio'
        }`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: 'radial-gradient(360px circle at var(--mx) var(--my), rgba(184,121,72,0.14), transparent 60%)' }}
        />
        {children}
      </div>
    </motion.div>
  )
}

const ADDONS = [
  { icon: VolumeX, label: 'Door & boot damping' },
  { icon: Droplets, label: 'Waterproof 7D mats' },
  { icon: Sun, label: 'Ambient light kits' },
  { icon: Gauge, label: 'Steering & gear wraps' },
]

export function PackagesGrid({ onSelect, selected }: { onSelect: (id: PackageId) => void; selected: PackageId | null }) {
  return (
    <section id="packages" className="relative overflow-hidden bg-studio py-24 md:py-36">
      <div aria-hidden className="absolute right-[-10%] top-10 h-[520px] w-[520px] rounded-full bg-copper/10 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <motion.div variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={inViewOnce}>
          <motion.p variants={fadeUp} className="hud text-copper">
            04 — Signature Packages
          </motion.p>
          <motion.h2 variants={fadeUp} className="display mt-5 max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] text-ink">
            Pick a starting point. <span className="text-muted">We tailor the rest.</span>
          </motion.h2>
        </motion.div>

        <motion.div
          variants={stagger(0.12)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {PACKAGES.map((pkg) => {
            const featured = pkg.id === 'flagship'
            const isSel = selected === pkg.id
            return (
              <div key={pkg.id} className={featured ? 'md:col-span-2 lg:col-span-1' : ''}>
                <TiltCard featured={featured}>
                  <div className="flex items-start justify-between [transform:translateZ(30px)]">
                    <span className="font-display text-[52px] font-bold leading-none tracking-[-0.05em] text-white/10">{pkg.index}</span>
                    <span
                      className={`hud rounded-full px-2.5 py-1 text-[10px] ${
                        featured ? 'bg-emerald-deep text-[#7fe0c2] ring-1 ring-emerald-glow' : 'text-copper ring-1 ring-copper/30'
                      }`}
                    >
                      {pkg.tier}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-[26px] font-bold leading-tight tracking-[-0.03em] text-ink [transform:translateZ(40px)]">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{pkg.summary}</p>
                  <div className="my-6 h-px stitch-border opacity-40" />
                  <ul className="space-y-3">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-3 text-[14.5px] text-ink">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-copper/15 text-copper">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {inc}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <p className="hud text-[10px] text-muted">
                      Ideal for · <span className="text-ink">{pkg.idealFor}</span>
                    </p>
                    <button
                      onClick={() => onSelect(pkg.id)}
                      className={`group/btn mt-4 flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-[14px] font-semibold transition-all ${
                        isSel
                          ? 'bg-copper text-obsidian'
                          : 'bg-white/[0.05] text-ink ring-1 ring-white/10 hover:bg-copper hover:text-obsidian'
                      }`}
                    >
                      {isSel ? 'Selected — edit in quote' : 'Select Package'}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                </TiltCard>
              </div>
            )
          })}
        </motion.div>

        {/* bento add-on strip */}
        <motion.div
          variants={stagger(0.06)}
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {ADDONS.map(({ icon: Icon, label }) => (
            <motion.div
              key={label}
              variants={fadeUp}
              className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-obsidian/60 px-4 py-4"
            >
              <Icon className="h-5 w-5 shrink-0 text-copper" />
              <span className="text-[13.5px] font-medium text-ink">{label}</span>
              <span className="hud ml-auto hidden text-[9.5px] text-muted sm:inline">Add-on</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
