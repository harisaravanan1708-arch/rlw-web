import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Car, Phone, X } from 'lucide-react'
import {
  PACKAGES,
  PRICE_FOOTNOTE,
  QUOTE_FINISHES,
  SEGMENTS,
  formatINR,
  getPackage,
  buildWhatsAppLink,
  PhoneFormatError,
  normalizePhone,
  phoneError as getPhoneError,
  requestCallback,
  specCode,
  type PackageId,
  type QuoteState,
} from '../lib/brand'
import { fadeUp, inViewOnce, stagger } from '../lib/motion'

const FINISH_SWATCH: Record<string, string> = {
  'Cognac Tan Leather': 'radial-gradient(circle at 35% 30%, #e0a77a, #8a4f2a 60%, #3a1f0e)',
  'Obsidian Alcantara': 'radial-gradient(circle at 35% 30%, #6b6f79, #2b2d33 60%, #111)',
  'Crimson Stitch Black': 'radial-gradient(circle at 35% 30%, #3a3c44, #111215 60%, #000)',
  'Dual-Tone': 'conic-gradient(from 210deg, #a8683d 0 50%, #15161a 50% 100%)',
}

function WhatsAppGlyph({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

function OptionGroup<T extends string>({
  step,
  label,
  options,
  value,
  onChange,
  swatches,
}: {
  step: string
  label: string
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  swatches?: Record<string, string>
}) {
  return (
    <motion.fieldset variants={fadeUp}>
      <legend className="flex items-center gap-3">
        <span className="hud flex h-7 w-7 items-center justify-center rounded-lg bg-copper/10 text-[10px] text-copper-ink ring-1 ring-copper/25">
          {step}
        </span>
        <span className="hud text-ink">{label}</span>
      </legend>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {options.map((o) => {
          const on = o === value
          return (
            <label
              key={o}
              className={`relative flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-3.5 text-[13.5px] font-medium transition-colors ${
                on ? 'border-copper/70 text-ink' : 'border-ink/[0.07] text-muted hover:border-ink/20 hover:text-ink'
              }`}
            >
              <input type="radio" name={label} value={o} checked={on} onChange={() => onChange(o)} className="sr-only" />
              {on && (
                <motion.span
                  layoutId={`opt-${label}`}
                  className="absolute inset-0 rounded-2xl bg-copper/[0.09]"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              {swatches?.[o] && (
                <span className="relative h-4 w-4 shrink-0 rounded-full ring-1 ring-ink/20" style={{ background: swatches[o] }} />
              )}
              <span className="relative leading-tight">{o}</span>
            </label>
          )
        })}
      </div>
    </motion.fieldset>
  )
}

function PackagePicker({ value, onChange }: { value: PackageId | null; onChange: (v: PackageId | null) => void }) {
  const options: { id: PackageId | null; label: string; price?: number }[] = [
    ...PACKAGES.map((p) => ({ id: p.id, label: p.short, price: p.price })),
    { id: null, label: 'Not sure yet' },
  ]
  return (
    <motion.fieldset variants={fadeUp}>
      <legend className="flex items-center gap-3">
        <span className="hud flex h-7 w-7 items-center justify-center rounded-lg bg-copper/10 text-[10px] text-copper-ink ring-1 ring-copper/25">
          01
        </span>
        <span className="hud text-ink">Studio Package</span>
      </legend>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {options.map((o) => {
          const on = o.id === value
          return (
            <label
              key={o.id ?? 'none'}
              className={`relative flex cursor-pointer flex-col gap-1 rounded-xl border px-3.5 py-3 transition-colors ${
                on ? 'border-copper/70 text-ink' : 'border-ink/[0.07] text-muted hover:border-ink/20 hover:text-ink'
              }`}
            >
              <input type="radio" name="package" checked={on} onChange={() => onChange(o.id)} className="sr-only" />
              {on && (
                <motion.span
                  layoutId="opt-package"
                  className="absolute inset-0 rounded-xl bg-copper/[0.09]"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative text-[13.5px] font-medium leading-tight">{o.label}</span>
              <span className={`relative font-display text-[15px] font-semibold tracking-[-0.02em] ${on ? 'text-copper-ink' : 'text-ink/70'}`}>
                {o.price ? formatINR(o.price) : 'Advise me'}
              </span>
            </label>
          )
        })}
      </div>
    </motion.fieldset>
  )
}

export function QuoteSection({ quote, onChange }: { quote: QuoteState; onChange: (q: QuoteState) => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [car, setCar] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [phoneMsg, setPhoneMsg] = useState<string | null>(null)
  const pkg = getPackage(quote.packageId)
  const set = (patch: Partial<QuoteState>) => {
    onChange({ ...quote, ...patch })
    if (status === 'done' || status === 'error') setStatus('idle')
  }
  const waLink = buildWhatsAppLink(quote, { name: name.trim(), phone: phone.trim(), car: car.trim() })

  const submitCallback = async (e: FormEvent) => {
    e.preventDefault()
    const normalized = normalizePhone(phone)
    if (normalized !== phone) setPhone(normalized)
    const issue = getPhoneError(normalized)
    if (issue) {
      setPhoneMsg(issue)
      return
    }
    setPhoneMsg(null)
    setStatus('sending')
    try {
      await requestCallback({ ...quote, name: name.trim(), phone: normalized, car: car.trim() })
      setStatus('done')
    } catch (err) {
      if (err instanceof PhoneFormatError) {
        setPhoneMsg(err.message)
        setStatus('idle')
        return
      }
      if (import.meta.env.DEV) console.error('[RLW] callback request failed:', err)
      setStatus('error')
    }
  }

  return (
    <section id="quote" className="relative bg-obsidian py-24 md:py-36">
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <motion.div variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={inViewOnce}>
          <motion.p variants={fadeUp} className="hud text-copper-ink">
            05 — Instant Quote & Booking
          </motion.p>
          <motion.h2 variants={fadeUp} className="display mt-5 max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] text-ink">
            Book your kit in <span className="text-copper-ink">three taps</span>.
          </motion.h2>
        </motion.div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:gap-10">
          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="space-y-10"
          >
            <PackagePicker value={quote.packageId} onChange={(packageId) => set({ packageId })} />
            <OptionGroup step="02" label="Car Segment" options={SEGMENTS} value={quote.segment} onChange={(segment) => set({ segment })} />
            <OptionGroup
              step="03"
              label="Signature Finish"
              options={QUOTE_FINISHES}
              value={quote.finish}
              onChange={(finish) => set({ finish })}
              swatches={FINISH_SWATCH}
            />
            <motion.div variants={fadeUp} className="grid gap-3 sm:grid-cols-3">
              {[
                { id: 'q-name', label: 'Your name', value: name, set: setName, type: 'text', auto: 'name', ph: 'Full name' },
                { id: 'q-phone', label: 'Phone', value: phone, set: setPhone, type: 'tel', auto: 'tel', ph: '10-digit mobile' },
                { id: 'q-car', label: 'Car make & model', value: car, set: setCar, type: 'text', auto: 'off', ph: 'e.g. Creta 2023' },
              ].map((f) => (
                <label key={f.id} htmlFor={f.id} className="block">
                  <span className="hud text-[10px] text-muted">{f.label}</span>
                  <input
                    id={f.id}
                    type={f.type}
                    autoComplete={f.auto}
                    value={f.value}
                    placeholder={f.ph}
                    onChange={(e) => {
                      f.set(e.target.value)
                      if (f.id === 'q-phone') setPhoneMsg(null)
                    }}
                    aria-invalid={f.id === 'q-phone' && !!phoneMsg}
                    aria-describedby={f.id === 'q-phone' && phoneMsg ? 'q-phone-error' : undefined}
                    className={`mt-2 w-full rounded-xl border bg-studio px-4 py-3 text-[14px] text-ink placeholder:text-zinc-600 focus:border-copper/70 focus:outline-none ${
                      f.id === 'q-phone' && phoneMsg ? 'border-red-400/70' : 'border-ink/[0.08]'
                    }`}
                  />
                </label>
              ))}
            </motion.div>
          </motion.div>

          {/* Live spec summary */}
          <motion.aside
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inViewOnce}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <div className="glass relative overflow-hidden rounded-[6px] p-6 md:p-7">
              <div className="relative flex items-center justify-between">
                <p className="hud text-muted">Live Specification</p>
                <motion.p key={specCode(quote)} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="hud text-copper-ink">
                  {specCode(quote)}
                </motion.p>
              </div>

              <AnimatePresence initial={false}>
                {pkg && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative overflow-hidden"
                  >
                    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-copper/40 bg-copper/10 px-4 py-3">
                      <div>
                        <p className="hud text-[9.5px] text-copper-ink">Package · {pkg.index} · {pkg.items} Items</p>
                        <p className="font-display text-[16px] font-semibold tracking-[-0.02em] text-ink">{pkg.name}</p>
                        <p className="mt-1 font-display text-[22px] font-bold tracking-[-0.03em] text-copper-ink">
                          {formatINR(pkg.price)}
                        </p>
                      </div>
                      <button
                        onClick={() => set({ packageId: null })}
                        className="rounded-full p-1.5 text-muted hover:bg-ink/10 hover:text-ink"
                        aria-label="Remove package"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <dl className="relative mt-5 divide-y divide-ink/[0.06]">
                {[
                  ['Package', pkg ? pkg.short : 'Not decided'],
                  ['Car segment', quote.segment],
                  ['Signature finish', quote.finish],
                  ['Vehicle', car.trim() || '—'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="hud text-[10px] text-muted">{k}</dt>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.dd
                        key={v}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="text-right text-[14.5px] font-semibold text-ink"
                      >
                        {v}
                      </motion.dd>
                    </AnimatePresence>
                  </div>
                ))}
              </dl>

              <div className="relative mt-6 space-y-3">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-4 text-[15px] font-semibold text-[#062a14] shadow-[0_12px_40px_-12px_rgba(37,211,102,0.7)] transition-transform hover:-translate-y-0.5"
                >
                  <WhatsAppGlyph /> Send Enquiry via WhatsApp
                </a>

                <form onSubmit={submitCallback}>
                  <AnimatePresence mode="wait" initial={false}>
                    {status === 'done' ? (
                      <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        className="flex items-center gap-3 rounded-2xl border border-crimson/60 bg-crimson-soft/50 px-5 py-3.5"
                      >
                        <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden>
                          <motion.circle
                            cx="16"
                            cy="16"
                            r="14"
                            fill="none"
                            stroke="#c8102e"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.5 }}
                          />
                          <motion.path
                            d="M10 16.5l4 4 8-9"
                            fill="none"
                            stroke="#c8102e"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.4, delay: 0.45 }}
                          />
                        </svg>
                        <div>
                          <p className="text-[14px] font-semibold text-ink">Callback requested</p>
                          <p className="text-[12.5px] text-muted">Our studio will ring {phone.trim()} shortly.</p>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.button
                        key="btn"
                        type="submit"
                        disabled={status === 'sending'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-ink/10 bg-ink/[0.04] px-5 py-4 text-[15px] font-semibold text-ink transition-colors hover:border-copper/60 disabled:opacity-60"
                      >
                        {status === 'sending' ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-copper border-t-transparent" />
                        ) : (
                          <Phone className="h-4 w-4 text-copper-ink" />
                        )}
                        {status === 'sending' ? 'Requesting…' : 'Request Callback'}
                      </motion.button>
                    )}
                  </AnimatePresence>
                  {status === 'error' && (
                    <p role="alert" className="mt-2 text-[12.5px] text-red-300">
                      We couldn't send your request just now. Please try again, or use WhatsApp above.
                    </p>
                  )}
                  {phoneMsg && (
                    <p role="alert" id="q-phone-error" className="mt-2 text-[12.5px] text-red-300">
                      {phoneMsg}
                    </p>
                  )}
                </form>
              </div>
              <p className="relative mt-5 flex items-center gap-2 text-[12px] text-muted">
                <Car className="h-3.5 w-3.5 text-copper-ink" /> {PRICE_FOOTNOTE}
              </p>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  )
}
