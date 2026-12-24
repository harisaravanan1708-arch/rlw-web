import { NAV_LINKS, STUDIO } from '../data/content'
import { PHOTO_CREDITS } from '../data/photos'
import { scrollToId } from '../lib/scroll'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-line bg-mist">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="h-9 w-9" />
            <span className="text-lg font-bold tracking-tight">{STUDIO.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-ink-soft">Custom car seat covers, interior lining, steering wraps and floor matting. Based in {STUDIO.region}.</p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em]">Quick links</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.id}><button type="button" onClick={() => scrollToId(l.id)} className="text-ink-soft transition hover:text-crimson">{l.label}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em]">Workshop</h2>
          <p className="mt-4 text-sm text-ink-soft">{STUDIO.hours || 'Visit and workshop timings are shared when we call you back.'}</p>
          <button type="button" onClick={() => scrollToId('enquiry')} className="mt-3 text-sm font-semibold text-crimson underline-offset-4 hover:underline">Book a callback</button>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-ink-soft sm:px-8">
          {PHOTO_CREDITS.length > 0 && (
            <p>
              Reference photos: {PHOTO_CREDITS.map((c, i) => <span key={c.file}>{i ? ' · ' : ''}{c.author} ({c.license})</span>)}. Other images are studio renders, not RLW job photos.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} {STUDIO.name}. All rights reserved.</p>
            <p className="rounded-full border border-line bg-white px-3 py-1 font-medium">Powered by Groot solution</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
