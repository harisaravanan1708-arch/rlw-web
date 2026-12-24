import { ArrowRight, BadgeCheck, MessageCircle } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { HERO_CAR, HERO_VIDEO } from '../data/showroomMedia'
import { gsap, reducedMotion } from '../lib/motion'
import { scrollToId } from '../lib/scroll'
import { Turntable } from './Turntable'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('[data-hero-line]', { yPercent: 110, duration: 1.1, stagger: 0.14 })
        .from('[data-hero-fade]', { opacity: 0, y: 18, duration: 0.8, stagger: 0.1 }, '-=0.6')
        .from('[data-hero-car]', { opacity: 0, scale: 0.94, y: 30, duration: 1.6 }, 0)
      // The car eases forward and the platform recedes as the page scrolls away.
      gsap.to('[data-hero-car]', { scale: 1.1, yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('[data-hero-copy]', { yPercent: -14, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom 30%', scrub: true } })
      const v = video.current
      if (v) {
        v.pause()
        const bind = () => gsap.to(v, { currentTime: v.duration || 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.3 } })
        if (v.readyState >= 1) bind()
        else v.addEventListener('loadedmetadata', bind, { once: true })
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="showroom" ref={root} className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-obsidian pt-24">
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 78%, rgba(255,255,255,0.09), transparent 70%), linear-gradient(180deg, #12151a 0%, #0b0d10 65%)' }} />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-48" style={{ background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px)', maskImage: 'linear-gradient(#000, transparent)', WebkitMaskImage: 'linear-gradient(#000, transparent)' }} />

      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-8" data-hero-copy>
        <p data-hero-fade className="eyebrow">Custom car interiors · Tamil Nadu</p>
        <h1 className="mt-4 font-bold leading-[0.95] tracking-[-0.04em] text-[clamp(2.6rem,7.2vw,6.6rem)]">
          <span className="block overflow-hidden pb-1"><span data-hero-line className="block">Crafted to Fit.</span></span>
          <span className="block overflow-hidden pb-2"><span data-hero-line className="block text-chrome">Built to Last.</span></span>
        </h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p data-hero-fade className="text-base leading-relaxed text-chrome/85 sm:text-lg">
            Custom OEM-grade car seat covers, interior lining and full cabin upgrades, tailored to your vehicle and finished to a factory standard.
          </p>
          <div data-hero-fade className="flex flex-wrap gap-3 lg:justify-end">
            <button type="button" onClick={() => scrollToId('studio')} className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-display text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ink transition hover:bg-chrome active:scale-[0.97]">
              Explore 3D Studio <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <button type="button" onClick={() => scrollToId('enquiry')} className="inline-flex items-center gap-2 rounded-full border border-chrome/40 px-6 py-3.5 font-display text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white hover:bg-white/5 active:scale-[0.97]">
              <MessageCircle size={15} aria-hidden /> Get Free Consultation
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-auto w-full flex-1 [--car-w:min(114%,calc((100svh-14rem)*1.95))]">
        <div data-hero-car className="pointer-events-none relative mx-auto" style={{ aspectRatio: '16 / 9', width: 'var(--car-w)', marginTop: 'calc(var(--car-w) * -0.15)' }}>
          <Turntable />
          {HERO_VIDEO ? (
            <video ref={video} src={HERO_VIDEO} muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-contain mix-blend-screen" />
          ) : (
            <img src={HERO_CAR.src} alt="A full sports sedan on a dark exhibition turntable" width={3200} height={1800} decoding="async" fetchPriority="high" draggable={false} className={`absolute inset-0 h-full w-full object-contain ${HERO_CAR.blend ? 'mix-blend-screen' : ''}`} />
          )}
        </div>
        <div data-hero-fade className="glass-dark absolute bottom-6 left-5 inline-flex items-center gap-2 rounded-full border hairline px-4 py-2 font-display text-[0.62rem] font-medium uppercase tracking-[0.22em] text-chrome sm:left-8">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-white" /></span>
          <BadgeCheck size={13} aria-hidden /> Factory-Finish Fitment • All Car Models
        </div>
      </div>
    </section>
  )
}
