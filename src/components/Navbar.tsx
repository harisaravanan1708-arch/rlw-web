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
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'glass border-b border-line/80' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <button type="button" onClick={() => go('top')} className="flex items-center gap-2.5 text-left" aria-label={`${STUDIO.name} — back to top`}>
          <Logo className="h-8 w-8" />
          <span className="text-[0.95rem] font-bold tracking-tight">{STUDIO.name}</span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => go(l.id)}
              aria-current={active === l.id ? 'true' : undefined}
              className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active === l.id ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go('enquiry')}
            className="inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(211,47,47,0.8)] transition hover:bg-crimson-deep active:scale-[0.97]"
          >
            <Phone size={15} aria-hidden /> <span className="hidden sm:inline">Book a Callback</span>
            <span className="sm:hidden">Callback</span>
          </button>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white lg:hidden"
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
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <ul className="mx-auto grid max-w-7xl gap-1 px-5 py-4 sm:px-8">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => go(l.id)} className="w-full rounded-xl px-3 py-3 text-left text-base font-medium hover:bg-mist">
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
