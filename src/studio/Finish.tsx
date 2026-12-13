import { useState, type FormEvent } from 'react'
import { buildWhatsAppLink, PACKAGES, PAINTS, phoneError, requestCallback, type Selection } from '../lib/brand'
import { StudioImage } from './StudioImage'
import { Swatch } from './Swatch'

type Status = { kind: 'idle' | 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

export function Finish({ active, choice, onCar }: { active: boolean; choice: Selection; onCar: (car: string) => void }) {
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const paint = PAINTS[choice.paint]
  const pack = PACKAGES[choice.pack]

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (status.kind === 'sending') return
    const invalid = phoneError(phone)
    if (invalid) return setStatus({ kind: 'error', message: invalid })
    setStatus({ kind: 'sending' })
    try {
      await requestCallback({ ...choice, phone })
      setStatus({ kind: 'sent' })
    } catch (error) {
      console.warn(error)
      setStatus({ kind: 'error', message: 'We could not save your request here. Please use “Get Quote on WhatsApp” instead.' })
    }
  }

  return (
    <section id="finish" inert={!active} aria-label="Your studio summary">
      <div className="finish-car">
        <div id="topcar">
          {PAINTS.map((p, i) => (
            <StudioImage key={p.name} src={p.top} className={i === choice.paint ? 'on' : ''} alt={i === choice.paint ? `${p.name} sedan from above` : ''} />
          ))}
        </div>
      </div>

      <div id="specs">
        <h2>Book the studio</h2>

        <article>
          <h3>Exterior tone</h3>
          <p>
            <i className="dot" style={{ background: paint.swatch }} />
            {paint.name}
          </p>
        </article>

        <article>
          <h3>Car make &amp; model</h3>
          <input type="text" value={choice.car} maxLength={60} placeholder="e.g., Honda City / Creta" aria-label="Car make and model" onChange={(e) => onCar(e.target.value)} />
        </article>

        <article className="wide spec-pack">
          <StudioImage src={pack.image} />
          <div>
            <h3>RLW lining package</h3>
            <p>
              {pack.code} {pack.name}
            </p>
            <small>{pack.kit}</small>
          </div>
          <Swatch colors={pack.swatch} />
        </article>

        <article className="wide booking">
          <h3>Custom quote &amp; booking</h3>
          <a className="whatsapp" href={buildWhatsAppLink(choice)} target="_blank" rel="noreferrer">
            Get Quote on WhatsApp →
          </a>
          <form onSubmit={submit} noValidate>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              maxLength={20}
              placeholder="Your phone number"
              aria-label="Phone number for a callback"
              aria-invalid={status.kind === 'error'}
              onChange={(e) => {
                setPhone(e.target.value)
                setStatus({ kind: 'idle' })
              }}
            />
            <button type="submit" disabled={status.kind === 'sending' || status.kind === 'sent'}>
              {status.kind === 'sending' ? 'Sending…' : status.kind === 'sent' ? 'Requested ✓' : 'Request Studio Callback'}
            </button>
          </form>
          <p className={`status${status.kind === 'sent' ? ' is-ok' : ''}`} role="status">
            {status.kind === 'error' && status.message}
            {status.kind === 'sent' && 'Thank you. The studio will call you back with your quote.'}
          </p>
        </article>
      </div>
    </section>
  )
}
