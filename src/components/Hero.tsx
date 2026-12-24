import { ArrowRight, BadgeCheck, MessageCircle } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { HERO_CAR, HERO_VIDEO } from '../data/showroomMedia'
import { whenRevealed } from '../lib/intro'
import { gsap, reducedMotion } from '../lib/motion'
import { scrollToId } from '../lib/scroll'
import { Turntable } from './Turntable'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let stopWaiting = () => {}
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      // Paused until the opening lets go (lib/intro.ts): the rings are there as the shutters part, then the car settles,
      // a sheen crosses its body, the headline rises, and the navbar (its own delay) and CTAs follow. Done by about 2.2s in total.
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      tl.from('[data-hero-rings]', { opacity: 0, scaleX: 0.9, scaleY: 0.9, duration: 0.6, transformOrigin: '50% 74%' }, 0)
        .from('[data-hero-car-in]', { opacity: 0, scale: 1.05, x: -22, duration: 0.8, transformOrigin: '50% 70%' }, 0.1)
        .fromTo('[data-hero-sheen]', { xPercent: -140 }, { xPercent: 720, duration: 1.1, ease: 'power2.inOut' }, 0.45)
        .from('[data-hero-line]', { yPercent: 110, duration: 0.55, stagger: 0.1 }, 0.2)
        .from('[data-hero-fade]', { opacity: 0, y: 14, duration: 0.4, stagger: 0.07 }, 0.45)
      stopWaiting = whenRevealed((skipped) => tl.timeScale(skipped ? 1.7 : 1).play())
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
    return () => {
      stopWaiting()
      ctx.revert()
    }
  }, [])

  return (
    <section id="showroom" ref={root} className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-obsidian pt-[4.5rem] md:pt-20">
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 78%, rgba(255,255,255,0.09), transparent 70%), linear-gradient(180deg, #12151B 0%, #0A0C10 65%)' }} />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-48" style={{ background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 9px)', maskImage: 'linear-gradient(#000, transparent)', WebkitMaskImage: 'linear-gradient(#000, transparent)' }} />

      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-8" data-hero-copy>
        <p data-hero-fade className="eyebrow">Custom car interiors · Tamil Nadu</p>
        <h1 className="mt-3 font-bold leading-[0.98] tracking-[-0.04em] text-[clamp(2rem,4.5vw,3.5rem)]">
          <span className="block overflow-hidden pb-1"><span data-hero-line className="block">Crafted to Fit.</span></span>
          <span className="block overflow-hidden pb-2"><span data-hero-line className="block text-gold">Built to Last.</span></span>
        </h1>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p data-hero-fade className="max-w-xl text-[13px] leading-relaxed text-chrome/85 md:text-[14px]">
            Custom OEM-grade car seat covers, interior lining and full cabin upgrades, tailored to your vehicle and finished to a factory standard.
          </p>
          <div data-hero-fade className="flex flex-wrap gap-3 lg:justify-end">
            <button type="button" onClick={() => scrollToId('studio')} className="group inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-on-gold transition hover:bg-gold-hover active:scale-[0.97] shimmer">
              Explore 3D Studio <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <button type="button" onClick={() => scrollToId('enquiry')} className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-gold hover:bg-gold-soft active:scale-[0.97]">
              <MessageCircle size={13} aria-hidden /> Get Free Consultation
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-auto flex w-full flex-1 items-center [--car-w:min(100%,calc((100svh-15rem)*1.95))] lg:[--car-w:min(108%,calc((100svh-15rem)*1.95))]">
        <div data-hero-car className="pointer-events-none relative mx-auto" style={{ aspectRatio: '16 / 9', width: 'var(--car-w)', marginTop: 'calc(var(--car-w) * -0.15)' }}>
          {/* Overhead studio spotlight behind the car, so the pearl bodywork separates from the dark stage. */}
          <div aria-hidden className="absolute -inset-x-[8%] -top-[18%] bottom-[8%]" style={{ background: 'radial-gradient(ellipse 46% 52% at 50% 36%, rgba(255,236,190,0.15), rgba(197,155,56,0.05) 45%, transparent 72%)' }} />
          <div data-hero-rings className="absolute inset-0"><Turntable /></div>
          <div data-hero-car-in className="absolute inset-0">
          {HERO_VIDEO ? (
            <video ref={video} src={HERO_VIDEO} muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-contain mix-blend-screen" />
          ) : (
            <img src={HERO_CAR.src} alt="A full sports sedan on a dark exhibition turntable" width={3200} height={1800} decoding="async" fetchPriority="high" draggable={false} className={`absolute inset-0 h-full w-full object-contain ${HERO_CAR.blend ? 'mix-blend-screen' : ''}`} />
          )}
          {/* A soft sheen that crosses the body once: a moving highlight clipped to the car's own silhouette. */}
          {!HERO_VIDEO && (
            <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: `url(${HERO_CAR.src})`, maskImage: `url(${HERO_CAR.src})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }}>
              <div data-hero-sheen className="absolute inset-y-0 left-0 w-[16%]" style={{ background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.55) 50%, transparent)', filter: 'blur(6px)' }} />
            </div>
          )}
          {/* Ground reflection: the car mirrored about its ground line and faded out. */}
          {!HERO_VIDEO && (
            <div aria-hidden className="absolute inset-0" style={{ WebkitMaskImage: 'linear-gradient(180deg, transparent 68.5%, rgba(0,0,0,0.5) 70%, transparent 86%)', maskImage: 'linear-gradient(180deg, transparent 68.5%, rgba(0,0,0,0.5) 70%, transparent 86%)' }}>
              <img src={HERO_CAR.src} alt="" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-contain opacity-30 blur-[1.5px]" style={{ transform: 'translateY(37%) scaleY(-1)' }} />
            </div>
          )}
          <div aria-hidden className="absolute left-1/2 top-[69%] h-[9%] w-[78%] -translate-x-1/2" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.20), transparent 70%)' }} />
          </div>
        </div>
      </div>
        <div data-hero-fade style={{ top: 'calc(100svh - 6.4rem)' }} className="glass-dark absolute left-5 inline-flex sm:left-8 items-center gap-2 rounded-full border hairline px-4 py-2 font-display text-[0.62rem] font-medium uppercase tracking-[0.22em] text-chrome sm:left-8">
        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-gold" /></span>
        <BadgeCheck size={13} aria-hidden /> Factory-Finish Fitment • All Car Models
      </div>
      <button type="button" data-hero-cue onClick={() => scrollToId('studio')} className="absolute left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 whitespace-nowrap font-display text-[0.58rem] uppercase tracking-[0.32em] text-chrome/70 transition hover:text-white" style={{ top: 'calc(100svh - 3.6rem)', animation: `cueIn 0.5s ease-out ${reducedMotion() ? 0 : 2.1}s both` }}>
        Scroll to explore
        <span aria-hidden className="h-5 w-px origin-top bg-gradient-to-b from-gold to-transparent" style={{ animation: 'cue 2s ease-in-out infinite' }} />
      </button>
    </section>
  )
}
