import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV_LINKS, STUDIO } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { Logo } from './Logo'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.getElementById(l.id)).filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${scrolled || open ? 'louver border-chrome/20' : 'border-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-4 px-5 sm:px-8">
        <button type="button" onClick={() => go('top')} className="flex items-center gap-3 text-left" aria-label={`${STUDIO.name} — back to top`}>
          <Logo className="h-8 w-8" />
          <span className="whitespace-nowrap font-display text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-white min-[420px]:text-[0.7rem] sm:text-[0.8rem] sm:tracking-[0.24em]"><span className="min-[400px]:hidden">RLW</span><span className="hidden min-[400px]:inline">{STUDIO.name}</span></span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => go(l.id)}
              aria-current={active === l.id ? 'true' : undefined}
              className={`rounded-full px-3.5 py-2 font-display text-[0.7rem] font-medium uppercase tracking-[0.22em] transition-colors ${active === l.id ? 'bg-white text-ink' : 'text-chrome hover:text-white'}`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go('enquiry')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2.5 font-display text-[0.64rem] sm:gap-2 sm:px-4 sm:text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink transition hover:bg-chrome active:scale-[0.97]"
          >
            <Phone size={14} aria-hidden /> <span className="hidden sm:inline">Book a Callback</span>
            <span className="sm:hidden">Callback</span>
          </button>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-chrome/30 text-white lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden border-t border-chrome/20 lg:hidden">
            <ul className="mx-auto grid max-w-[1500px] gap-1 px-5 py-4 sm:px-8">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => go(l.id)} className="w-full rounded-xl px-3 py-3 text-left font-display text-sm font-medium uppercase tracking-[0.2em] text-chrome hover:bg-white/5 hover:text-white">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
