import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2, MessageCircle, Phone, Send, TriangleAlert } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { STUDIO } from '../data/content'
import { telLink, whatsappLink } from '../lib/contact'
import { useEnquiry } from '../lib/enquiry-context'
import { LocationMap } from './LocationMap'
import { isDemoMode, parseIndianPhone, saveEnquiry } from '../lib/supabase'

const TIMES = ['Anytime', 'Morning (9am – 12pm)', 'Afternoon (12pm – 4pm)', 'Evening (4pm – 8pm)']

type Errors = Partial<Record<'name' | 'phone' | 'carModel', string>>

const field = 'mt-1.5 w-full rounded-xl border border-line bg-white px-3 text-[16px] lg:text-[13px] h-10 lg:h-9 outline-none transition placeholder:text-ink-soft/50 focus:border-gold focus:ring-4 focus:ring-gold/20'

export function EnquiryForm() {
  const { summary, segment, nonce, setSummary } = useEnquiry()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [carModel, setCarModel] = useState('')
  const [time, setTime] = useState(TIMES[0])
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [flash, setFlash] = useState(false)

  // A new spec or service from elsewhere on the page re-opens the form with a highlight.
  useEffect(() => {
    if (!nonce) return
    setStatus('idle')
    setFlash(true)
    const t = window.setTimeout(() => setFlash(false), 1600)
    return () => window.clearTimeout(t)
  }, [nonce])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Please enter your name.'
    const normalised = parseIndianPhone(phone)
    if (!normalised) next.phone = 'Enter a valid 10-digit Indian mobile number.'
    if (carModel.trim().length < 2) next.carModel = 'Tell us your car make and model.'
    setErrors(next)
    if (Object.keys(next).length || !normalised) return

    setStatus('sending')
    try {
      const result = await saveEnquiry({ name, phone: normalised, carModel, carSegment: segment, summary, callbackTime: time })
      setMessage(result.saved ? 'We’ve got your enquiry and will call you back shortly.' : 'Demo mode: Supabase isn’t connected yet, so this enquiry was not saved.')
      setStatus('done')
    } catch (err) {
      console.warn('Enquiry failed', err)
      setMessage('We couldn’t send that just now. Please try again in a moment.')
      setStatus('error')
    }
  }

  const reset = () => {
    setName(''); setPhone(''); setCarModel(''); setTime(TIMES[0]); setSummary(''); setStatus('idle'); setErrors({})
  }

  return (
    <section id="enquiry" className="on-dark bg-obsidian py-10 md:py-14 lg:py-16">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-10">
        <div>
          <p className="eyebrow">Enquiry</p>
          <h2 className="mt-3 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">Book a callback. We’ll quote your exact car.</h2>
          <p className="mt-3 max-w-md text-[13px] text-chrome/85 md:text-[14px]">Every interior is cut to a specific model, so we quote after hearing what you have in mind. Leave your details and we’ll call you.</p>
          <ul className="mt-5 grid gap-2.5 text-[13px]">
            {['No obligation, no hard sell', 'We confirm materials, colours and timeline on the call', 'Your spec from the 3D Studio is attached automatically'].map((t) => (
              <li key={t} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-white" aria-hidden />{t}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={telLink} data-testid="call-link" className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-[12px] font-semibold text-white transition hover:border-gold hover:bg-gold-soft"><Phone size={14} className="text-gold" aria-hidden /> {STUDIO.phone}</a>
            <a href={whatsappLink({ name, phone, car: carModel, summary })} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-link" className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-[12px] font-semibold text-on-gold transition hover:bg-gold-hover"><MessageCircle size={14} aria-hidden /> WhatsApp us</a>
          </div>
          <div className="mt-5"><LocationMap /></div>
        </div>

        <div className={`relative rounded-[1.5rem] border bg-white p-4 text-ink shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)] transition-colors duration-500 md:p-6 ${flash ? 'border-gold ring-4 ring-gold/30' : 'border-white'}`}>
          <AnimatePresence mode="wait" initial={false}>
            {status === 'done' ? (
              <motion.div key="done" initial={{ clipPath: 'circle(0% at 50% 40%)' }} animate={{ clipPath: 'circle(150% at 50% 40%)' }} transition={{ duration: 0.6 }} className="grid min-h-[22rem] place-items-center text-center" role="status">
                <div>
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.2 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-on-gold">
                    <Check size={30} strokeWidth={3} aria-hidden />
                  </motion.span>
                  <h3 className="mt-5 text-2xl font-bold tracking-tight">Thank you, {name.trim().split(' ')[0]}.</h3>
                  <p className="mx-auto mt-2 max-w-sm text-ink-soft">{message}</p>
                  {isDemoMode && <p data-testid="demo-note" className="mx-auto mt-3 max-w-sm rounded-xl bg-mist px-3 py-2 text-xs text-ink-soft">Add your Supabase keys to .env.local to save leads.</p>}
                  <a href={whatsappLink({ name, phone, car: carModel, summary })} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[13px] font-semibold text-on-gold transition hover:bg-gold-hover"><MessageCircle size={15} aria-hidden /> Message us on WhatsApp</a>
                  <br />
                  <button type="button" onClick={reset} className="mt-4 text-sm font-semibold text-ink underline-offset-4 hover:underline">Send another enquiry</button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={submit} initial={false} className="grid gap-3" aria-label="Callback enquiry">
                <div>
                  <label htmlFor="enq-name" className="text-[12px] font-semibold">Full name</label>
                  <input id="enq-name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'enq-name-err' : undefined} placeholder="Your name" className={field} />
                  {errors.name && <p id="enq-name-err" className="mt-1.5 text-sm text-red-700">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="enq-phone" className="text-[12px] font-semibold">Phone / WhatsApp number</label>
                  <input id="enq-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'enq-phone-err' : undefined} placeholder="98765 43210" className={field} />
                  {errors.phone && <p id="enq-phone-err" className="mt-1.5 text-sm text-red-700">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="enq-car" className="text-[12px] font-semibold">Car make &amp; model</label>
                  <input id="enq-car" name="car_model" value={carModel} onChange={(e) => setCarModel(e.target.value)} aria-invalid={!!errors.carModel} aria-describedby={errors.carModel ? 'enq-car-err' : undefined} placeholder="e.g. Honda City, Hyundai Creta" className={field} />
                  {errors.carModel && <p id="enq-car-err" className="mt-1.5 text-sm text-red-700">{errors.carModel}</p>}
                </div>
                <div>
                  <label htmlFor="enq-summary" className="text-[12px] font-semibold">Selected service / spec <span className="font-normal text-ink-soft">(optional)</span></label>
                  <textarea id="enq-summary" name="summary" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Choose a spec in the 3D Studio or a service above, or describe what you need." className={`${field} h-auto resize-none py-2`} />
                </div>
                <div>
                  <label htmlFor="enq-time" className="text-[12px] font-semibold">Preferred callback time <span className="font-normal text-ink-soft">(optional)</span></label>
                  <select id="enq-time" name="time" value={time} onChange={(e) => setTime(e.target.value)} className={field}>
                    {TIMES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>

                {status === 'error' && (
                  <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"><TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />{message}</p>
                )}
                <button type="submit" disabled={status === 'sending'} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-[13px] font-semibold text-on-gold transition hover:bg-gold-hover active:scale-[0.98] disabled:opacity-70">
                  {status === 'sending' ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Sending…</> : <><Send size={16} aria-hidden /> Request Quote &amp; Callback</>}
                </button>
                <a href={whatsappLink({ name, phone, car: carModel, summary })} target="_blank" rel="noopener noreferrer" data-testid="form-whatsapp" className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line text-[13px] font-semibold text-ink transition hover:border-gold hover:text-ink"><MessageCircle size={15} aria-hidden /> Or send these details on WhatsApp</a>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
