import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2, Send, TriangleAlert } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useEnquiry } from '../lib/enquiry-context'
import { isDemoMode, parseIndianPhone, saveEnquiry } from '../lib/supabase'

const TIMES = ['Anytime', 'Morning (9am – 12pm)', 'Afternoon (12pm – 4pm)', 'Evening (4pm – 8pm)']

type Errors = Partial<Record<'name' | 'phone' | 'carModel', string>>

const field = 'mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition placeholder:text-ink-soft/50 focus:border-crimson focus:ring-4 focus:ring-crimson/10'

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
    <section id="enquiry" className="bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <p className="eyebrow">Enquiry</p>
          <h2 className="mt-3 text-[clamp(1.9rem,4vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">Book a callback. We’ll quote your exact car.</h2>
          <p className="mt-4 max-w-md text-ink-soft">Every interior is cut to a specific model, so we quote after hearing what you have in mind. Leave your details and we’ll call you.</p>
          <ul className="mt-8 grid gap-3 text-sm">
            {['No obligation, no hard sell', 'We confirm materials, colours and timeline on the call', 'Your spec from the 3D Studio is attached automatically'].map((t) => (
              <li key={t} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-crimson" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>

        <div className={`relative rounded-[1.75rem] border bg-white p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.3)] transition-colors duration-500 sm:p-8 ${flash ? 'border-crimson' : 'border-line'}`}>
          <AnimatePresence mode="wait" initial={false}>
            {status === 'done' ? (
              <motion.div key="done" initial={{ clipPath: 'circle(0% at 50% 40%)' }} animate={{ clipPath: 'circle(150% at 50% 40%)' }} transition={{ duration: 0.6 }} className="grid min-h-[22rem] place-items-center text-center" role="status">
                <div>
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.2 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-crimson text-white">
                    <Check size={30} strokeWidth={3} aria-hidden />
                  </motion.span>
                  <h3 className="mt-5 text-2xl font-extrabold tracking-tight">Thank you, {name.trim().split(' ')[0]}.</h3>
                  <p className="mx-auto mt-2 max-w-sm text-ink-soft">{message}</p>
                  {isDemoMode && <p data-testid="demo-note" className="mx-auto mt-3 max-w-sm rounded-xl bg-mist px-3 py-2 text-xs text-ink-soft">Add your Supabase keys to .env.local to save leads.</p>}
                  <button type="button" onClick={reset} className="mt-6 text-sm font-semibold text-crimson underline-offset-4 hover:underline">Send another enquiry</button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={submit} initial={false} className="grid gap-5" aria-label="Callback enquiry">
                <div>
                  <label htmlFor="enq-name" className="text-sm font-semibold">Full name</label>
                  <input id="enq-name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'enq-name-err' : undefined} placeholder="Your name" className={field} />
                  {errors.name && <p id="enq-name-err" className="mt-1.5 text-sm text-crimson-deep">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="enq-phone" className="text-sm font-semibold">Phone / WhatsApp number</label>
                  <input id="enq-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'enq-phone-err' : undefined} placeholder="98765 43210" className={field} />
                  {errors.phone && <p id="enq-phone-err" className="mt-1.5 text-sm text-crimson-deep">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="enq-car" className="text-sm font-semibold">Car make &amp; model</label>
                  <input id="enq-car" name="car_model" value={carModel} onChange={(e) => setCarModel(e.target.value)} aria-invalid={!!errors.carModel} aria-describedby={errors.carModel ? 'enq-car-err' : undefined} placeholder="e.g. Honda City, Hyundai Creta" className={field} />
                  {errors.carModel && <p id="enq-car-err" className="mt-1.5 text-sm text-crimson-deep">{errors.carModel}</p>}
                </div>
                <div>
                  <label htmlFor="enq-summary" className="text-sm font-semibold">Selected service / spec <span className="font-normal text-ink-soft">(optional)</span></label>
                  <textarea id="enq-summary" name="summary" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Choose a spec in the 3D Studio or a service above, or describe what you need." className={`${field} resize-none`} />
                </div>
                <div>
                  <label htmlFor="enq-time" className="text-sm font-semibold">Preferred callback time <span className="font-normal text-ink-soft">(optional)</span></label>
                  <select id="enq-time" name="time" value={time} onChange={(e) => setTime(e.target.value)} className={field}>
                    {TIMES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>

                {status === 'error' && (
                  <p role="alert" className="flex items-start gap-2 rounded-xl bg-crimson/[0.07] px-4 py-3 text-sm text-crimson-deep"><TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />{message}</p>
                )}
                <button type="submit" disabled={status === 'sending'} className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-crimson px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(211,47,47,0.9)] transition hover:bg-crimson-deep active:scale-[0.98] disabled:opacity-70">
                  {status === 'sending' ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Sending…</> : <><Send size={16} aria-hidden /> Request Quote &amp; Callback</>}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
