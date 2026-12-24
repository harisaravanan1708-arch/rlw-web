import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, MessageCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SERVICES, type Service } from '../data/content'
import { useEnquiry } from '../lib/enquiry-context'

const spans = ['sm:col-span-2 lg:col-span-2 lg:row-span-2', '', '', 'lg:col-span-2', '', 'sm:col-span-2 lg:col-span-1']

export function Services() {
  const [open, setOpen] = useState<Service | null>(null)
  const { openEnquiry } = useEnquiry()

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
          <h2 className="mt-3 text-[clamp(1.9rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-0.035em]">Everything inside your cabin, done properly.</h2>
        </div>

        <ul className="mt-10 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[14rem]">
          {SERVICES.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay: (i % 3) * 0.08 }} className={spans[i]}>
              <button type="button" onClick={() => setOpen(s)} className="group relative h-full w-full overflow-hidden rounded-3xl border border-line text-left" aria-label={`${s.title}: view details`}>
                <img src={s.photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: s.position }} />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                  <span>
                    <span className="block text-lg font-bold leading-tight tracking-tight">{s.title}</span>
                    <span className="mt-1 block max-w-xs text-sm text-white/80">{s.blurb}</span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition group-hover:bg-ink group-hover:text-white"><ArrowUpRight size={16} aria-hidden /></span>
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
                <img src={open.photo} alt={open.title} className="h-full w-full object-cover" style={{ objectPosition: open.position }} />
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
                  className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-graphite active:scale-[0.98]"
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
