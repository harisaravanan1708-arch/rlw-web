import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, MessageCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SERVICES, type Service } from '../data/content'
import { useEnquiry } from '../lib/enquiry-context'
import { useServicePhotos } from '../lib/useServicePhotos'

export function Services() {
  const [open, setOpen] = useState<Service | null>(null)
  const { openEnquiry } = useEnquiry()
  const photoOf = useServicePhotos(SERVICES)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <section id="services" className="bg-sculpt py-20 text-ink sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Services</p>
          <h2 className="mt-3 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">Everything inside your cabin, done properly.</h2>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 md:mt-8">
          {SERVICES.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay: (i % 3) * 0.08 }} className="h-48 sm:h-52">
              <button type="button" onClick={() => setOpen(s)} className="group relative h-full w-full overflow-hidden rounded-2xl border border-line text-left" aria-label={`${s.title}: view details`}>
                {photoOf(s) ? (
                  <img src={photoOf(s)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: s.position }} />
                ) : (
                  <span data-slot={s.slot} className="absolute inset-0 grid place-items-start bg-[radial-gradient(ellipse_at_30%_30%,#2a2f38,#12151B)] p-4 font-display text-[10px] uppercase tracking-[0.16em] text-chrome/60">Photo coming soon</span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                  <span>
                    <span className="block text-base font-bold leading-tight tracking-tight">{s.title}</span>
                    <span className="mt-1 block max-w-xs text-[12px] leading-snug text-white/80">{s.blurb}</span>
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold text-on-gold transition group-hover:bg-white group-hover:text-ink"><ArrowUpRight size={16} aria-hidden /></span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={open.title}>
            <motion.button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute inset-0 bg-black/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 36 }}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-white text-ink shadow-2xl"
            >
              <div className="relative aspect-[4/3] shrink-0">
                {photoOf(open) ? (
                  <img src={photoOf(open)} alt={open.title} className="h-full w-full object-cover" style={{ objectPosition: open.position }} />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-[radial-gradient(ellipse_at_50%_40%,#2a2f38,#12151B)] font-display text-[10px] uppercase tracking-[0.16em] text-chrome/60">Photo coming soon</div>
                )}
                <button type="button" onClick={() => setOpen(null)} aria-label="Close details" className="glass-light absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full"><X size={18} /></button>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="eyebrow">Service</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight">{open.title}</h3>
                <p className="mt-2 text-ink-soft">{open.blurb}</p>
                <h4 className="mt-6 text-sm font-bold uppercase tracking-wider">Materials &amp; specs</h4>
                <ul className="mt-3 grid gap-2.5 text-sm">
                  {open.specs.map((p) => (
                    <li key={p} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-ink" aria-hidden />{p}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => { const s = open; setOpen(null); window.setTimeout(() => openEnquiry(`Service enquiry: ${s.title}`, ''), 80) }}
                  className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-on-gold transition hover:bg-gold-hover active:scale-[0.98]"
                >
                  <MessageCircle size={16} aria-hidden /> Enquire for this Service
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
