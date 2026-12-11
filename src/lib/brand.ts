/**
 * Brand, catalogue and enquiry configuration for Raja Lining Works.
 * ⚠️ Contact details in STUDIO are PLACEHOLDERS — replace with the studio's real values before going live.
 */

export const STUDIO = {
  name: 'Raja Lining Works',
  short: 'RLW',
  tagline: 'Precision Auto Interiors & Bespoke Car Accessories',
  /** International format, digits only (country code + number) — used for https://wa.me/ links. PLACEHOLDER. */
  whatsapp: '910000000000',
  /** Display phone. PLACEHOLDER. */
  phoneDisplay: '+91 00000 00000',
  /** PLACEHOLDER hours — confirm with studio. */
  hours: [
    { day: 'Mon – Sat', time: '09:30 – 19:30' },
    { day: 'Sunday', time: 'By appointment' },
  ],
  /** PLACEHOLDER address line. */
  address: 'Studio visits by appointment',
} as const

/* ------------------------------------------------------------------ */
/* Leather finishes (hero configurator + 3D materials)                 */
/* ------------------------------------------------------------------ */

export type FinishId = 'cognac' | 'alcantara' | 'crimson'

export interface Finish {
  id: FinishId
  label: string
  swatch: string
  leather: string
  insert: string
  sheen: string
  stitch: string
  roughness: number
  /** Thread name shown in the hero configurator. */
  thread: string
}

export const FINISHES: Record<FinishId, Finish> = {
  cognac: {
    id: 'cognac',
    label: 'Cognac Tan Leather',
    swatch: '#a8683d',
    leather: '#8a4f2a',
    insert: '#a8673b',
    sheen: '#f3c49c',
    stitch: '#f1e3cf',
    roughness: 0.5,
    thread: 'Ivory',
  },
  alcantara: {
    id: 'alcantara',
    label: 'Obsidian Alcantara',
    swatch: '#2b2d33',
    leather: '#24262b',
    insert: '#34373e',
    sheen: '#7d818c',
    stitch: '#b87948',
    roughness: 0.92,
    thread: 'Saddle',
  },
  crimson: {
    id: 'crimson',
    label: 'Crimson Stitch Black',
    swatch: '#15161a',
    leather: '#111215',
    insert: '#1b1c21',
    sheen: '#5c5f69',
    stitch: '#c8102e',
    roughness: 0.38,
    thread: 'Crimson',
  },
}

export const FINISH_ORDER: FinishId[] = ['cognac', 'alcantara', 'crimson']

/* ------------------------------------------------------------------ */
/* Studio packages — real RLW kit prices                               */
/* ------------------------------------------------------------------ */

/** Cabin zones the 3D stage can focus. */
export type ZoneId = 'roof' | 'seats-floor' | 'doors' | 'full-cabin' | 'pillars' | 'cockpit'

export type PackageId =
  | 'roof-lining'
  | 'seat-floor'
  | 'door-damping'
  | 'sedan-makeover'
  | 'pillar-trim'
  | 'dash-steering'

export interface StudioPackage {
  id: PackageId
  index: string
  name: string
  /** Short label for chips, marquee, quote pills. */
  short: string
  zone: ZoneId
  zoneLabel: string
  /** Kit price in INR. */
  price: number
  items: number
  highlights: string[]
  /** Stored as `service_focus` on enquiries. */
  focus: string
  flagship?: boolean
}

export const PACKAGES: StudioPackage[] = [
  {
    id: 'roof-lining',
    index: '01',
    name: 'Full Car Roof Lining Package',
    short: 'Roof Lining',
    zone: 'roof',
    zoneLabel: 'Roof Liner',
    price: 3940,
    items: 4,
    highlights: [
      'Headliner fabric replacement',
      'High-temp adhesive bonding',
      'Dome light & sun-visor trim alignment',
    ],
    focus: 'Roof Lining',
  },
  {
    id: 'seat-floor',
    index: '02',
    name: 'Complete 5-Seater PU Seat & Floor Package',
    short: 'Seats & Floor',
    zone: 'seats-floor',
    zoneLabel: 'Seats + Floor Pan',
    price: 11250,
    items: 3,
    highlights: [
      'Custom-tailored PU leather seat upholstery',
      'High-density bolster foam reinforcement',
      'Full cabin 7D / laminated floor lining',
    ],
    focus: 'Seats & Flooring',
    flagship: true,
  },
  {
    id: 'door-damping',
    index: '03',
    name: '4-Door Sound Damping & Trim Kit',
    short: 'Door Damping',
    zone: 'doors',
    zoneLabel: '4-Door Panels',
    price: 5030,
    items: 4,
    highlights: [
      'Multi-layer butyl damping sheets, all 4 doors',
      'Rattle elimination',
      'Leatherette door pad inserts',
    ],
    focus: 'Sound Damping & Door Trim',
  },
  {
    id: 'sedan-makeover',
    index: '04',
    name: 'Sedan Interior Makeover Kit',
    short: 'Sedan Makeover',
    zone: 'full-cabin',
    zoneLabel: 'Full Cabin',
    price: 4210,
    items: 4,
    highlights: [
      'Coordinated seat refresh',
      'Floor protection',
      'Console trim detailing',
      'Cabin finish restoration, tailored for sedans',
    ],
    focus: 'Interior Makeover',
  },
  {
    id: 'pillar-trim',
    index: '05',
    name: 'Roof Beading & Pillar Trim Kit',
    short: 'Pillars & Beading',
    zone: 'pillars',
    zoneLabel: 'A / B / C Pillars',
    price: 1810,
    items: 3,
    highlights: [
      'A/B/C pillar fabric re-wrapping',
      'OEM-fit rubber roof beading channels',
      'Wind-noise seal restoration',
    ],
    focus: 'Pillars & Beading',
  },
  {
    id: 'dash-steering',
    index: '06',
    name: 'Premium Dashboard & Steering Care Kit',
    short: 'Dash & Steering',
    zone: 'cockpit',
    zoneLabel: 'Cockpit',
    price: 1840,
    items: 3,
    highlights: ['Hand-stitched steering wheel wrap', 'UV-shield dashboard conditioning', 'Trim protection'],
    focus: 'Dashboard & Steering',
  },
]

export const PRICE_FOOTNOTE = 'Starting kit price. Final quote varies by vehicle model.'

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const formatINR = (n: number) => `₹${inr.format(n)}`

export const getPackage = (id: PackageId | null | undefined) => PACKAGES.find((p) => p.id === id)
export const packageLabel = (p: StudioPackage) => `${p.name} (${formatINR(p.price)})`

/* ------------------------------------------------------------------ */
/* Quote builder                                                       */
/* ------------------------------------------------------------------ */

export const SEGMENTS = ['Hatchback', 'Sedan', 'Compact SUV', 'Full-Size SUV / MPV'] as const
export const QUOTE_FINISHES = ['Cognac Tan Leather', 'Obsidian Alcantara', 'Crimson Stitch Black', 'Dual-Tone'] as const

export type Segment = (typeof SEGMENTS)[number]
export type QuoteFinish = (typeof QUOTE_FINISHES)[number]

export interface QuoteState {
  packageId: PackageId | null
  segment: Segment
  finish: QuoteFinish
}

export const NAV_LINKS = [
  { id: 'craft', label: 'Craft' },
  { id: 'build-story', label: 'Build Story' },
  { id: 'before-after', label: 'Before / After' },
  { id: 'packages', label: 'Packages' },
  { id: 'quote', label: 'Get Quote' },
] as const

export const FINISH_TO_QUOTE: Record<FinishId, QuoteFinish> = {
  cognac: 'Cognac Tan Leather',
  alcantara: 'Obsidian Alcantara',
  crimson: 'Crimson Stitch Black',
}

const ZONE_CODE: Record<ZoneId, string> = {
  roof: 'RF',
  'seats-floor': 'SF',
  doors: 'DR',
  'full-cabin': 'FC',
  pillars: 'PL',
  cockpit: 'CP',
}

/** Short code for the configured spec, e.g. RLW-SF-SED-TC. */
export function specCode(q: QuoteState): string {
  const abbr = (s: string) => {
    const words = s.replace(/[^A-Za-z /-]/g, '').split(/[\s/&-]+/).filter(Boolean)
    const code = words.length === 1 ? words[0].slice(0, 3) : words.map((w) => w[0]).join('')
    return code.toUpperCase().slice(0, 3)
  }
  const pkg = getPackage(q.packageId)
  return ['RLW', pkg ? ZONE_CODE[pkg.zone] : 'GEN', abbr(q.segment), abbr(q.finish)].join('-')
}

export interface EnquiryDetails {
  name?: string
  phone?: string
  car?: string
}

export function buildWhatsAppLink(q: QuoteState, d: EnquiryDetails = {}): string {
  const pkg = getPackage(q.packageId)
  const lines = [
    `Hello ${STUDIO.name}! I'd like to book a studio visit.`,
    '',
    `Spec code: ${specCode(q)}`,
    pkg
      ? `• Package: ${pkg.name} — ${formatINR(pkg.price)} kit price (${pkg.items} items)`
      : '• Package: Not decided yet — please advise',
    `• Car segment: ${q.segment}`,
    `• Signature finish: ${q.finish}`,
    d.car ? `• Car make & model: ${d.car}` : null,
    d.name ? `• Name: ${d.name}` : null,
    d.phone ? `• Phone: ${d.phone}` : null,
    '',
    'Please confirm the final price for my car and the next available slot.',
  ].filter((l): l is string => l !== null)
  return `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
}

/* ------------------------------------------------------------------ */
/* Phone validation — mirrors supabase/schema.sql                       */
/* ------------------------------------------------------------------ */

/** Mirrors the `phone_format` check constraint in supabase/schema.sql. */
const PHONE_DB_RE = /^[0-9 +()-]{10,20}$/

/** Turns stray separators (dots, underscores, slashes) into spaces and collapses whitespace. */
export function normalizePhone(raw: string): string {
  return raw
    .replace(/[._/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Returns a user-facing error for an invalid phone number, or null if it is valid (expects a normalized value). */
export function phoneError(phone: string): string | null {
  const digits = phone.replace(/\D/g, '').length
  if (digits < 10 || digits > 13) return 'Enter a phone number with 10–13 digits.'
  if (!PHONE_DB_RE.test(phone)) return 'Use only digits, spaces, +, ( ) or - in the phone number.'
  return null
}

export class PhoneFormatError extends Error {}

/* ------------------------------------------------------------------ */
/* Supabase enquiry insert                                             */
/* ------------------------------------------------------------------ */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Stores a callback request in the Supabase `website_enquiries` table via the REST API.
 * Uses the public anon key; the table's RLS policy allows insert only.
 * `return=minimal` matters: with no select policy, asking for the inserted row back would fail.
 * Throws on any failure so the UI never shows a false confirmation.
 */
export async function requestCallback(payload: QuoteState & EnquiryDetails): Promise<void> {
  const phone = normalizePhone(payload.phone ?? '')
  const issue = phoneError(phone)
  if (issue) throw new PhoneFormatError(issue)
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Enquiry service is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  }
  const pkg = getPackage(payload.packageId)
  const res = await fetch(`${SUPABASE_URL}/rest/v1/website_enquiries`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      customer_name: payload.name?.trim().slice(0, 120) || null,
      phone,
      car_segment: payload.segment,
      service_focus: pkg?.focus ?? 'General enquiry',
      finish: payload.finish,
      package_name: pkg ? packageLabel(pkg) : null,
      car_model: payload.car?.trim().slice(0, 80) || null,
    }),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Enquiry insert failed (${res.status}) ${detail}`)
  }
}
