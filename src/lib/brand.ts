/**
 * Brand data, studio packages and the two enquiry channels (WhatsApp and Supabase).
 * The studio is enquiry-only: nothing here carries a price.
 */

export const STUDIO = {
  name: 'Raja Lining Works',
  // TODO: replace with the studio's real number (country code + number, digits only).
  whatsapp: '910000000000',
}

/** Studio artwork built by scripts/build-assets.mjs. Replace any file with a real photo of the same name. */
export const art = (name: string) => `${import.meta.env.BASE_URL}images/rlw/${name}.jpg`

export const PAINTS = [
  { name: 'Crimson Red', swatch: '#c8102e', side: art('car-side-crimson'), top: art('car-top-view') },
  { name: 'Saddle Copper', swatch: '#b8642c', side: art('car-side-copper'), top: art('car-top-view-copper') },
  { name: 'Obsidian Graphite', swatch: '#2b2e34', side: art('car-side-obsidian'), top: art('car-top-view-obsidian') },
  { name: 'Alabaster Pearl', swatch: '#e6e0d4', side: art('car-side-pearl'), top: art('car-top-view-pearl') },
]

/**
 * `zoom` / `focus` frame the close-up shown when a package is picked. `illustration` marks artwork that is a
 * drawing rather than a photograph, and is labelled as such on screen. `swatch` is the leather / suede pair.
 */
export const PACKAGES = [
  { code: '01', name: 'Complete 5-Seater PU & Floor', kit: '3-Item Full Cabin Kit', image: art('pkg-01-seats-floor'), swatch: ['#17181b', '#b87948'], zoom: 1.35, focus: '28% 45%', illustration: false, pins: ['Twin-needle UV stitching', 'OEM-grade adhesive bonding'] },
  { code: '02', name: 'Full Car Roof Lining', kit: '4-Item Headliner Kit', image: art('pkg-02-roof-lining'), swatch: ['#363a42', '#8d93a0'], zoom: 1.06, focus: '50% 45%', illustration: true, pins: ['Suede headliner re-lining', 'Visor and console refit'] },
  { code: '03', name: '4-Door Sound Damping & Trim', kit: '4-Item Acoustic Kit', image: art('pkg-03-door-damping'), swatch: ['#aeb6c2', '#23262d'], zoom: 1.06, focus: '50% 55%', illustration: true, pins: ['Multi-layer butyl damping', 'Stitched leatherette door pads'] },
  { code: '04', name: 'Sedan Interior Makeover', kit: '4-Item Tailored Kit', image: art('pkg-04-sedan-makeover'), swatch: ['#111214', '#c8102e'], zoom: 1.35, focus: '40% 48%', illustration: false, pins: ['Coordinated seat tailoring', 'Console and armrest trim'] },
  { code: '05', name: 'Roof Beading & Pillar Trim', kit: '3-Item Trim & Seal Kit', image: art('pkg-05-pillars-beading'), swatch: ['#4a4f58', '#0b0d11'], zoom: 1.06, focus: '50% 45%', illustration: true, pins: ['A / B / C pillar wrapping', 'OEM-style beading seals'] },
  { code: '06', name: 'Dashboard & Steering Care', kit: '3-Item Cockpit Kit', image: art('pkg-06-dashboard-steering'), swatch: ['#14171d', '#b87948'], zoom: 1.06, focus: '45% 50%', illustration: true, pins: ['Hand-stitched wheel wrap', 'UV-shield dashboard care'] },
]

export const HOTSPOTS = [
  { x: 30, y: 58, title: 'Foam density', text: 'Cushioning is matched to each seat so bolsters hold their shape.' },
  { x: 55, y: 34, title: 'Custom pattern cutting', text: 'Covers are cut to the seat they go on, for a fitted, crease-free finish.' },
  { x: 74, y: 70, title: 'Acoustic insulation', text: 'Damping layers go in behind the trim to quieten road noise.' },
]

export interface Selection {
  paint: number
  pack: number
  car: string
}

const describe = ({ paint, pack }: Selection) => {
  const p = PACKAGES[pack]
  return { paint: PAINTS[paint].name, pack: `${p.code} ${p.name}`, kit: p.kit }
}

export function buildWhatsAppLink(selection: Selection) {
  const d = describe(selection)
  const lines = [
    `Hello ${STUDIO.name}, I'd like a custom quote.`,
    `• Exterior: ${d.paint}`,
    `• RLW package: ${d.pack} (${d.kit})`,
    selection.car.trim() ? `• Car: ${selection.car.trim()}` : '',
  ].filter(Boolean)
  return `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
}

/** `._/\` are accepted while typing and turned into spaces, so the database constraint still passes. */
export const normalizePhone = (value: string) => value.replace(/[._/\\]+/g, ' ').replace(/\s+/g, ' ').trim()

/** Same rule as the `phone_format` constraint in supabase/schema.sql, plus a 10–13 digit check. */
export function phoneError(value: string): string | null {
  const phone = normalizePhone(value)
  const digits = phone.replace(/\D/g, '').length
  if (!/^[0-9 +()-]{10,20}$/.test(phone) || digits < 10 || digits > 13) {
    return 'Enter a valid phone number (10 to 13 digits).'
  }
  return null
}

/** Saves a callback request to `website_enquiries`. Throws if it could not be saved. */
export async function requestCallback(selection: Selection & { phone: string }) {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase is not configured.')
  const d = describe(selection)
  const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/website_enquiries`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      phone: normalizePhone(selection.phone),
      car_model: selection.car.trim() || null,
      service_focus: d.kit,
      finish: `Exterior: ${d.paint}`,
      package_name: d.pack,
    }),
  })
  if (!response.ok) throw new Error(`Enquiry could not be saved (${response.status}).`)
}
