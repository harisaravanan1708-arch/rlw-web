import credits from '../lib/photo-credits.json'

/** Photographs live in public/images/rlw/. Swap any file for a real RLW photo of the same name. */
export const photo = (name: string) => `${import.meta.env.BASE_URL}images/rlw/${name}.jpg`

export const PHOTOS = {
  hero: photo('car-side-crimson'),
  seats: photo('pkg-01-seats-floor'),
  roof: photo('pkg-02-roof-lining'),
  door: photo('pkg-03-door-damping'),
  makeover: photo('pkg-04-sedan-makeover'),
  trim: photo('pkg-05-pillars-beading'),
  steering: photo('pkg-06-dashboard-steering'),
  worn: photo('before-stock'),
}

/** Licence credits for the photographs that need attribution. */
export const PHOTO_CREDITS = Object.entries(credits as Record<string, { author: string; license: string; source: string }>).map(
  ([file, c]) => ({ file, ...c }),
)
