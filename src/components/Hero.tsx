import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, BadgeCheck, MessageCircle } from 'lucide-react'
import { useRef } from 'react'
import { PHOTOS } from '../data/photos'
import { scrollToId } from '../lib/scroll'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const carY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])
  const cardY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60])
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 40])

  const px = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 70, damping: 18 })
  const carX = useTransform(sx, (v) => v * 18)
  const cardX = useTransform(sx, (v) => v * -26)

  return (
    <section
      id="showroom"
      ref={ref}
      onPointerMove={(e) => px.set((e.clientX / window.innerWidth - 0.5) * 2)}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-b from-white via-white to-mist pt-24 pb-20"
    >
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 -z-10 h-[38rem] w-[38rem] rounded-full bg-crimson/[0.07] blur-3xl" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <motion.div style={{ y: textY }} className="relative z-10">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="eyebrow">
            Custom car interiors · Tamil Nadu
          </motion.p>
          <h1 className="mt-4 text-[clamp(2.5rem,6.4vw,5.2rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">
            <span className="block overflow-hidden">
              <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
                Crafted to Fit.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span className="block text-crimson" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}>
                Built to Last.
              </motion.span>
            </span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }} className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Custom OEM-grade car seat covers, interior lining and full cabin upgrades, tailored to your vehicle and finished to a factory standard.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }} className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToId('studio')}
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-crimson active:scale-[0.97]"
            >
              Explore 3D Studio <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollToId('enquiry')}
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-6 py-3.5 text-sm font-semibold transition hover:border-crimson hover:text-crimson active:scale-[0.97]"
            >
              <MessageCircle size={16} aria-hidden /> Get Free Consultation
            </button>
          </motion.div>
        </motion.div>

        <div className="relative">
          <motion.div style={{ y: carY, x: carX }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={PHOTOS.hero}
                alt="Crimson sports sedan in a white studio"
                width={3840}
                height={2160}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full scale-[1.04] object-contain mix-blend-multiply"
              />
            </div>
          </motion.div>

          <motion.figure
            style={{ y: cardY, x: cardX }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="glass absolute -bottom-14 right-0 w-36 overflow-hidden sm:-bottom-6 rounded-2xl border border-white/80 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] sm:w-60"
          >
            <img src={PHOTOS.seats} alt="Diamond-quilted black leather seats with crimson stitching" width={2400} height={1357} loading="eager" decoding="async" className="aspect-[4/3] w-full object-cover" style={{ objectPosition: '28% 45%' }} />
            <figcaption className="px-3 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-soft">Cabin detail</figcaption>
          </motion.figure>

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="glass absolute left-0 top-2 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-xs font-semibold shadow-sm sm:left-4"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-crimson" />
            </span>
            <BadgeCheck size={14} className="text-crimson" aria-hidden />
            Factory-Finish Fitment • All Car Models
          </motion.div>
        </div>
      </div>
    </section>
  )
}
