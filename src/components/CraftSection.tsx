import { motion } from 'framer-motion'
import { PACKAGES, formatINR } from '../lib/brand'
import { fadeUp, inViewOnce, stagger } from '../lib/motion'
import { SmartImage } from './SmartImage'
import { StitchIllustration } from './StudioIllustrations'

const STEPS = [
  { title: 'Measure & template', body: 'Every panel is traced on your car, not pulled from a catalogue size.' },
  { title: 'Pattern & cut', body: 'Material is graded for grain and tone, then cut so seams run true across the cabin.' },
  { title: 'Stitch & bond', body: 'Double-needle seams and high-temp adhesive that holds through summer heat.' },
  { title: 'OEM-mount fitment', body: 'Panels re-seat on factory clips and mounts, so trims, airbags and sensors behave as designed.' },
]

/** Kinetic ticker of the six studio kits with their prices. */
export function Marquee() {
  const row = [...PACKAGES, ...PACKAGES]
  return (
    <div className="relative z-10 border-y border-[rgba(244,244,245,0.08)] bg-obsidian py-4" aria-label="Studio kits and prices">
      <div className="overflow-hidden">
        <div className="flex w-max animate-marquee items-center">
          {row.map((p, i) => (
            <span
              key={i}
              aria-hidden={i >= PACKAGES.length}
              className="hud flex items-center gap-3 whitespace-nowrap border-r border-[rgba(244,244,245,0.08)] px-8 text-[12px] text-muted"
            >
              <span className="text-copper">{p.index}</span>
              {p.short}
              <span className="font-display text-[15px] font-semibold normal-case tracking-[-0.01em] text-ink">{formatINR(p.price)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CraftSection() {
  return (
    <section id="craft" className="relative bg-obsidian py-24 md:py-36">
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-0">
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          className="lg:col-span-7 lg:pr-16"
        >
          <motion.p variants={fadeUp} className="hud text-copper">
            01 — The Craft
          </motion.p>
          <motion.h2 variants={fadeUp} className="display mt-5 text-[clamp(2.2rem,5vw,4.4rem)] text-ink">
            Every seam measured.
            <br />
            <span className="text-muted">Every panel patterned for your cabin.</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 max-w-xl text-[16px] leading-relaxed text-muted">
            Raja Lining Works re-lines roofs, re-trims seats and doors, and restores pillars and cockpits by hand.
            Each car gets its own pattern, cut and fitted to the factory mounts.
          </motion.p>

          <motion.ol variants={stagger(0.08)} className="mt-14 border-t border-[rgba(244,244,245,0.08)]">
            {STEPS.map(({ title, body }, i) => (
              <motion.li
                key={title}
                variants={fadeUp}
                className="group grid grid-cols-[3.5rem_1fr] gap-x-4 border-b border-[rgba(244,244,245,0.08)] py-6 sm:grid-cols-[4.5rem_14rem_1fr]"
              >
                <span className="hud pt-1 text-copper">0{i + 1}</span>
                <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink transition-colors group-hover:text-copper-light">
                  {title}
                </h3>
                <p className="col-start-2 mt-1 text-[14.5px] leading-relaxed text-muted sm:col-start-3 sm:mt-0">{body}</p>
              </motion.li>
            ))}
          </motion.ol>
        </motion.div>

        <motion.figure
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={inViewOnce}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-5 lg:mt-24"
        >
          <SmartImage
            src="/images/craft-detail.jpg"
            alt="Close-up of hand-stitched perforated tan leather car upholstery"
            fallback={<StitchIllustration className="h-full w-full" />}
            className="aspect-[4/5] w-full rounded-[4px] ring-1 ring-white/10"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
          <span className="hud absolute left-4 top-4 rounded-full bg-obsidian/70 px-3 py-1.5 text-[10px] text-ink ring-1 ring-white/10 backdrop-blur">
            Macro · Seam 04 / Bolster
          </span>
          <figcaption className="absolute inset-x-0 bottom-0 grid grid-cols-3 border-t border-white/10">
            {[
              ['Double', 'needle seams'],
              ['High-temp', 'adhesive bond'],
              ['OEM', 'clip refit'],
            ].map(([v, l], i) => (
              <div key={l} className={`px-4 py-4 ${i ? 'border-l border-white/10' : ''}`}>
                <p className="font-display text-[18px] font-bold tracking-[-0.03em] text-ink">{v}</p>
                <p className="hud text-[9.5px] text-muted">{l}</p>
              </div>
            ))}
          </figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
