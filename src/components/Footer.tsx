import { NAV_LINKS, STUDIO } from '../data/content'
import { PHOTO_CREDITS } from '../data/photos'
import { telLink, whatsappLink } from '../lib/contact'
import { scrollToId } from '../lib/scroll'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="on-dark border-t border-chrome/20 bg-obsidian text-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] md:py-10">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="h-6" />
            <span className="text-base font-bold tracking-tight">{STUDIO.name}</span>
          </div>
          <p className="mt-3 max-w-sm text-[13px] text-chrome/70">Custom car seat covers, interior lining, steering wraps and floor matting. Based in {STUDIO.region}.</p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-gold">Quick links</h2>
          <ul className="mt-3 grid gap-2 text-[13px]">
            {NAV_LINKS.map((l) => (
              <li key={l.id}><button type="button" onClick={() => scrollToId(l.id)} className="text-chrome/70 transition hover:text-gold">{l.label}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-gold">Workshop</h2>
          <p className="mt-3 text-[13px] text-chrome/70">{STUDIO.hours || 'Visit and workshop timings are shared when we call you back.'}</p>
          <p className="mt-3 grid gap-1.5 text-[13px]"><a href={telLink} className="text-white transition hover:text-gold">{STUDIO.phone}</a><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-chrome/70 transition hover:text-gold">WhatsApp</a><a href={STUDIO.directions} target="_blank" rel="noopener noreferrer" className="text-chrome/70 transition hover:text-gold">Get directions</a></p>
          <button type="button" onClick={() => scrollToId('enquiry')} className="mt-3 text-sm font-semibold text-gold underline-offset-4 hover:underline">Book a callback</button>
        </div>
      </div>
      <div className="border-t border-chrome/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 text-[11px] text-chrome/70 sm:px-8">
          {PHOTO_CREDITS.length > 0 && (
            <p>
              Reference photos: {PHOTO_CREDITS.map((c, i) => <span key={c.file}>{i ? ' · ' : ''}{c.author} ({c.license})</span>)}. Other images are studio renders, not RLW job photos.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} {STUDIO.name}. All rights reserved.</p>
            <p className="rounded-full border border-gold/40 bg-gold-soft px-3 py-1 font-medium">Powered by Groot solution</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
