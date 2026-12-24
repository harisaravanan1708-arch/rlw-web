import { Navigation, MapPin } from 'lucide-react'
import { STUDIO } from '../data/content'

/** Google Maps, darkened to sit in the obsidian page: the embed is greyscaled, inverted and dimmed, with a gold hairline frame. */
export function LocationMap() {
  return (
    <div data-testid="location-map">
      <div className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-[#C59B38]/25 bg-[#12151B] md:h-[300px]">
        <iframe
          title="Raja Lining Works on Google Maps"
          src={STUDIO.mapEmbed}
          className="h-full w-full border-0"
          style={{ filter: 'grayscale(100%) invert(92%) contrast(92%) brightness(86%)' }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
        {/* Soft inner edge so the map melts into the frame. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_36px_8px_rgba(10,12,16,0.65)]" />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-chrome/80">
        <span className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-gold" aria-hidden /> {STUDIO.name}, {STUDIO.area}</span>
        <a href={STUDIO.directions} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-gold transition hover:text-gold-hover">
          <Navigation size={13} aria-hidden /> Get directions
        </a>
      </div>
    </div>
  )
}
