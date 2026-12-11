import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { NAV_LINKS, STUDIO } from '../lib/brand'
import { EASE_OUT, scrollToId, useMagnetic } from '../lib/motion'

export function RlwEmblem({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="rlw-emblem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D9A273" />
          <stop offset="100%" stopColor="#7A4A28" />
        </linearGradient>
      </defs>
      <path d="M24 2.5 43 13.25v21.5L24 45.5 5 34.75v-21.5Z" fill="#0d0d10" stroke="url(#rlw-emblem)" strokeWidth="1.6" />
      <path d="M24 7.5 38.6 15.75v16.5L24 40.5 9.4 32.25v-16.5Z" fill="none" stroke="#B87948" strokeOpacity="0.8" strokeWidth="0.9" strokeDasharray="2.2 1.6" />
      <text
        x="24"
        y="28.5"
        textAnchor="middle"
        fontFamily="Space Grotesk, sans-serif"
        fontWeight="700"
        fontSize="11.5"
        letterSpacing="0.6"
        fill="#F4F4F5"
      >
        RLW
      </text>
    </svg>
  )
}

export function Navbar() {
  const reduced = !!useReducedMotion()
  const { scrollYProgress, scrollY } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 })
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('')
  const magnet = useMagnetic<HTMLButtonElement>(0.3)

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))

  // Scroll-spy: the last section whose top has passed 45% of the viewport is active.
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.45
      let current = ''
      for (const l of NAV_LINKS) {
        const el = document.getElementById(l.id)
        if (el && el.getBoundingClientRect().top <= line) current = l.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id, reduced)
  }

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
      className="fixed inset-x-3 top-3 z-50 md:inset-x-6 md:top-4"
    >
      <nav
        aria-label="Primary"
        className={`relative mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-hidden rounded-2xl px-3 py-2.5 transition-[background,box-shadow] duration-500 md:px-4 ${
          scrolled ? 'glass shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]' : 'border border-transparent bg-transparent'
        }`}
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
          }}
          className="flex shrink-0 items-center gap-2.5"
          aria-label={`${STUDIO.name} — back to top`}
        >
          <RlwEmblem />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-ink">Raja Lining Works</span>
            <span className="hud mt-1 hidden text-[9.5px] text-copper sm:block">Precision Auto Interiors</span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  go(l.id)
                }}
                className={`relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  active === l.id ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.06] ring-1 ring-copper/30"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <motion.button
            ref={magnet.ref}
            style={magnet.style}
            onPointerMove={magnet.onPointerMove}
            onPointerLeave={magnet.onPointerLeave}
            onClick={() => go('quote')}
            className="group relative hidden items-center gap-2 overflow-hidden rounded-full bg-copper px-4 py-2.5 text-[13px] font-semibold text-obsidian shadow-[0_8px_30px_-8px_rgba(184,121,72,0.8)] sm:inline-flex"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            Book Studio Visit
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </motion.button>
          <button
            onClick={() => setOpen((o) => !o)}
            className="glass inline-flex h-10 w-10 items-center justify-center rounded-xl lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* 2px copper scroll-progress hairline */}
        <motion.span
          aria-hidden
          style={{ scaleX: progress }}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-copper-deep via-copper to-copper-light"
        />
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="glass mx-auto mt-2 max-w-7xl rounded-2xl p-2 lg:hidden"
          >
            {NAV_LINKS.map((l, i) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  go(l.id)
                }}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium text-ink hover:bg-white/5"
              >
                <span>{l.label}</span>
                <span className="hud text-copper">0{i + 1}</span>
              </a>
            ))}
            <button
              onClick={() => go('quote')}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-copper px-4 py-3 text-[14px] font-semibold text-obsidian sm:hidden"
            >
              Book Studio Visit <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
