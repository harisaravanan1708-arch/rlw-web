import { useReducedMotion } from 'framer-motion'
import { Clock, MapPin, Phone } from 'lucide-react'
import { NAV_LINKS, PACKAGES, PRICE_FOOTNOTE, STUDIO, formatINR } from '../lib/brand'
import { scrollToId } from '../lib/motion'
import { RlwEmblem } from './Navbar'

export function Footer() {
  const reduced = !!useReducedMotion()
  return (
    <footer className="relative overflow-hidden border-t border-ink/[0.06] bg-studio pt-20">
      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-5 pb-40 md:grid-cols-2 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] md:pb-56">
        <div>
          <div className="flex items-center gap-3">
            <RlwEmblem className="h-11 w-11" />
            <div>
              <p className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink">{STUDIO.name}</p>
              <p className="hud text-[10px] text-copper-ink">{STUDIO.tagline}</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-[14.5px] leading-relaxed text-muted">
            A bespoke interior studio for cars: seat lining, upholstery, damping, flooring and accessories, hand-finished
            to OEM fitment.
          </p>
          <a
            href={`https://wa.me/${STUDIO.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-copper/40 px-4 py-2 text-[13px] font-medium text-ink hover:bg-crimson hover:text-white"
          >
            <Phone className="h-4 w-4" /> {STUDIO.phoneDisplay}
          </a>
        </div>

        <div>
          <p className="hud text-muted">Studio Kits</p>
          <ul className="mt-5 space-y-2.5">
            {PACKAGES.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-4 text-[14px] text-ink/85">
                <span>{p.short}</span>
                <span className="font-display tabular-nums text-muted">{formatINR(p.price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11.5px] text-muted/80">{PRICE_FOOTNOTE}</p>
        </div>

        <div>
          <p className="hud text-muted">Studio Hours</p>
          <ul className="mt-5 space-y-3">
            {STUDIO.hours.map((h) => (
              <li key={h.day} className="flex items-start gap-2.5 text-[14px]">
                <Clock className="mt-0.5 h-4 w-4 text-copper-ink" />
                <span>
                  <span className="block text-ink">{h.day}</span>
                  <span className="text-muted">{h.time}</span>
                </span>
              </li>
            ))}
            <li className="flex items-start gap-2.5 text-[14px]">
              <MapPin className="mt-0.5 h-4 w-4 text-copper-ink" />
              <span className="text-muted">{STUDIO.address}</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="hud text-muted">Navigate</p>
          <ul className="mt-5 space-y-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToId(l.id, reduced)
                  }}
                  className="text-[14px] text-ink/85 transition-colors hover:text-copper-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-2 border-t border-ink/[0.06] px-5 py-6 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between md:px-8">
        <p>© {new Date().getFullYear()} {STUDIO.name}. All rights reserved.</p>
        <p className="hud text-[10px]">Crafted by hand · Fitted with precision</p>
      </div>

      {/* watermark */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-10 select-none whitespace-nowrap text-center font-display text-[19vw] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(15,23,42,0.08)]"
      >
        RAJA LINING
      </p>
    </footer>
  )
}
