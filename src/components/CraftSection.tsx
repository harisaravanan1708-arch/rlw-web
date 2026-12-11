import { motion } from 'framer-motion'
import { Ruler, Scissors, ShieldCheck, Sparkles } from 'lucide-react'
import { fadeUp, inViewOnce, stagger } from '../lib/motion'
import { SmartImage } from './SmartImage'
import { StitchIllustration } from './StudioIllustrations'

const SERVICES = [
  'Seat Lining',
  'Custom Upholstery',
  'Acoustic Damping',
  '7D Luxury Flooring',
  'Alcantara Roof Liners',
  'Door Pad Inserts',
  'Steering Wraps',
  'Ambient Lighting',
  'Car Accessories',
]

const STEPS = [
  { icon: Ruler, title: 'Measure & Template', body: 'Every panel is traced on your car, not pulled from a generic catalogue size.' },
  { icon: Scissors, title: 'Pattern & Cut', body: 'Leather is graded for grain and tone, then cut so the pattern runs true across the cabin.' },
  { icon: Sparkles, title: 'Hand-Finished Stitch', body: 'Double-needle seams with UV-stable bonded thread hold their line and colour over time.' },
  { icon: ShieldCheck, title: 'OEM-Mount Fitment', body: 'Panels re-seat on factory clips and mounts, so airbags, sensors and trims behave as designed.' },
]

export function Marquee() {
  const row = [...SERVICES, ...SERVICES]
  return (
    <div className="relative border-y border-white/5 bg-studio py-4" aria-label="Services">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-studio to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-studio to-transparent" />
      <div className="overflow-hidden">
        <div className="flex w-max animate-marquee items-center gap-10 pr-10">
          {row.map((s, i) => (
            <span key={i} className="hud flex items-center gap-10 whitespace-nowrap text-[12px] text-muted" aria-hidden={i >= SERVICES.length}>
              {s}
              <span className="h-1.5 w-1.5 rotate-45 bg-copper" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CraftSection() {
  return (
    <section id="craft" className="relative overflow-hidden bg-obsidian py-24 md:py-36">
      <div aria-hidden className="absolute -left-40 top-20 h-[480px] w-[480px] rounded-full bg-emerald-deep/30 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <motion.div variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={inViewOnce}>
          <motion.p variants={fadeUp} className="hud text-copper">
            01 — The Craft
          </motion.p>
          <motion.h2 variants={fadeUp} className="display mt-5 text-[clamp(2.2rem,5vw,4.2rem)] text-ink">
            Every seam measured.
            <br />
            <span className="text-muted">Every panel patterned for your cabin.</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 max-w-xl text-[16px] leading-relaxed text-muted">
            Raja Lining Works is a studio for people who notice the details: the line of a seam, how a bolster
            holds you through a corner, how quiet the cabin is at highway speed. We re-line, re-trim and re-specify
            car interiors by hand.
          </motion.p>

          <motion.ol variants={stagger(0.08)} className="mt-12 grid gap-4 sm:grid-cols-2">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <motion.li
                key={title}
                variants={fadeUp}
                className="group relative rounded-2xl border border-white/[0.06] bg-studio/70 p-5 transition-colors hover:border-copper/40"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-copper/10 text-copper ring-1 ring-copper/25">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="hud text-muted">Step 0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{body}</p>
              </motion.li>
            ))}
          </motion.ol>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotate: 1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={inViewOnce}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <SmartImage
            src="/images/craft-detail.jpg"
            alt="Close-up of hand-stitched perforated tan leather car upholstery"
            fallback={<StitchIllustration className="h-full w-full" />}
            className="aspect-[4/5] w-full rounded-[28px] ring-1 ring-white/10"
          />
          <div className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
          <div className="glass absolute left-4 top-4 rounded-full px-3 py-1.5">
            <span className="hud text-[10px] text-ink">Macro · Seam 04 / Bolster</span>
          </div>
          <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
            {[
              ['8', 'SPI double-stitch'],
              ['1.2', 'mm Nappa hide'],
              ['UV', 'Bonded thread'],
            ].map(([v, l]) => (
              <div key={l} className="glass rounded-xl px-3 py-2.5">
                <p className="font-display text-[22px] font-bold tracking-[-0.03em] text-ink">{v}</p>
                <p className="hud text-[9.5px] text-muted">{l}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
