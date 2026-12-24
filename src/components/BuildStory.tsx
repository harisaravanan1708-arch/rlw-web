import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { CHAPTERS } from '../data/content'

export function BuildStory() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(CHAPTERS.length - 1, Math.floor(v * CHAPTERS.length))))
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <section id="process" className="bg-white">
      {/* Mobile and reduced-motion: simple stacked chapters. */}
      <div className={`mx-auto max-w-7xl px-5 py-20 sm:px-8 ${reduce ? '' : 'md:hidden'}`}>
        <p className="eyebrow">The process</p>
        <h2 className="mt-3 text-[clamp(1.9rem,4vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">From measurement to showroom finish.</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {CHAPTERS.map((c) => (
            <article key={c.n}>
              <img src={c.photo} alt="" loading="lazy" decoding="async" width={2400} height={1357} className="aspect-[4/3] w-full rounded-2xl object-cover" style={{ objectPosition: c.position }} />
              <p className="mt-5 text-sm font-bold text-crimson tabular-nums">{c.n}</p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight">{c.title}</h3>
              <p className="mt-2 text-ink-soft">{c.body}</p>
              <ul className="mt-4 grid gap-2 text-sm">
                {c.points.map((p) => (
                  <li key={p} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-crimson" aria-hidden />{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      {/* Desktop: sticky, scroll-linked chapters. */}
      {!reduce && (
        <div ref={ref} className="relative hidden h-[300vh] md:block">
          <div className="sticky top-0 flex h-screen items-center overflow-hidden">
            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-8 lg:grid-cols-2">
              <div>
                <p className="eyebrow">The process</p>
                <h2 className="mt-3 text-[clamp(1.9rem,3.6vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">From measurement to showroom finish.</h2>
                <div className="relative mt-10 min-h-[17rem]">
                  {CHAPTERS.map((c, i) => (
                    <motion.article
                      key={c.n}
                      aria-hidden={i !== active}
                      initial={false}
                      animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -24 : 24 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className={`absolute inset-0 ${i === active ? '' : 'pointer-events-none'}`}
                    >
                      <p className="text-sm font-bold text-crimson tabular-nums">{c.n}</p>
                      <h3 className="mt-1 text-3xl font-bold tracking-tight">{c.title}</h3>
                      <p className="mt-3 max-w-md text-ink-soft">{c.body}</p>
                      <ul className="mt-5 grid gap-2 text-sm">
                        {c.points.map((p) => (
                          <li key={p} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-crimson" aria-hidden />{p}</li>
                        ))}
                      </ul>
                    </motion.article>
                  ))}
                </div>
                <div className="mt-6 flex items-center gap-4" aria-hidden>
                  <div className="h-1 w-48 overflow-hidden rounded-full bg-line"><motion.div style={{ width: bar }} className="h-full bg-crimson" /></div>
                  <span className="text-xs font-semibold tabular-nums text-ink-soft">0{active + 1} / 0{CHAPTERS.length}</span>
                </div>
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-line shadow-[0_30px_80px_-40px_rgba(0,0,0,0.4)]">
                {CHAPTERS.map((c, i) => (
                  <motion.img
                    key={c.n}
                    src={c.photo}
                    alt={i === active ? c.title : ''}
                    loading="lazy"
                    decoding="async"
                    initial={false}
                    animate={{ clipPath: i <= active ? 'circle(150% at 50% 50%)' : 'circle(0% at 50% 50%)', scale: i === active ? 1 : 1.12 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: c.position }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
