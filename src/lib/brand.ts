/**
 * Brand + business configuration for Raja Lining Works.
 * ⚠️ Contact details below are PLACEHOLDERS — replace with the studio's real values before going live.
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

export type FinishId = 'tan' | 'obsidian' | 'emerald'

export interface Finish {
  id: FinishId
  label: string
  swatch: string
  /** Main leather base colour (sRGB hex). */
  leather: string
  /** Quilted insert panels. */
  insert: string
  sheen: string
  stitch: string
  roughness: number
}

export const FINISHES: Record<FinishId, Finish> = {
  tan: {
    id: 'tan',
    label: 'Nappa Tan Copper',
    swatch: '#a8683d',
    leather: '#7a4527',
    insert: '#9a5a33',
    sheen: '#f0b48a',
    stitch: '#e7a06a',
    roughness: 0.52,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Black',
    swatch: '#18181b',
    leather: '#121215',
    insert: '#1c1c21',
    sheen: '#6b6b78',
    stitch: '#b87948',
    roughness: 0.4,
  },
  emerald: {
    id: 'emerald',
    label: 'Forest Emerald',
    swatch: '#1f6e5a',
    leather: '#0e3229',
    insert: '#154a3c',
    sheen: '#5fc4a4',
    stitch: '#d9b48a',
    roughness: 0.48,
  },
}

export const FINISH_ORDER: FinishId[] = ['tan', 'obsidian', 'emerald']

export type PackageId = 'essential' | 'executive' | 'flagship'

export interface StudioPackage {
  id: PackageId
  index: string
  name: string
  tier: string
  summary: string
  inclusions: string[]
  idealFor: string
  /** Service focus pre-selected in the quote builder. */
  service: ServiceFocus
}

export const PACKAGES: StudioPackage[] = [
  {
    id: 'essential',
    index: '01',
    name: 'Essential Protection Kit',
    tier: 'Daily Driver',
    summary: 'Tailored protection that looks factory-fitted, built for daily wear and spills.',
    inclusions: ['Custom-fit seat covers', '7D diamond-quilt floor mats', 'Hand-stitched steering wrap'],
    idealFor: 'New cars & daily commuters',
    service: 'Seat Lining',
  },
  {
    id: 'executive',
    index: '02',
    name: 'Executive Studio Package',
    tier: 'Most Requested',
    summary: 'A full Nappa re-line with matching door pads and a quieter, more composed cabin.',
    inclusions: ['Full Nappa seat lining', 'Matching door pad inserts', '2-layer acoustic damping'],
    idealFor: 'Sedans & chauffeur-driven cabins',
    service: 'Full Interior',
  },
  {
    id: 'flagship',
    index: '03',
    name: 'Bespoke Flagship Build',
    tier: 'Signature',
    summary: 'A ground-up cabin restoration: every surface re-specified, lit and finished by hand.',
    inclusions: [
      'Full cabin restoration',
      'Alcantara roof liner',
      'Ambient cockpit lighting',
      'Custom accessories suite',
    ],
    idealFor: 'Enthusiast & flagship builds',
    service: 'Full Interior',
  },
]

export const SEGMENTS = ['Hatchback', 'Sedan', 'Compact SUV', 'Full-Size SUV / MPV'] as const
export const SERVICES = ['Seat Lining', 'Full Interior', 'Flooring & Damping', 'Accessories'] as const
export const QUOTE_FINISHES = ['Tan Copper', 'Obsidian Black', 'Forest Emerald', 'Dual-Tone'] as const

export type Segment = (typeof SEGMENTS)[number]
export type ServiceFocus = (typeof SERVICES)[number]
export type QuoteFinish = (typeof QUOTE_FINISHES)[number]

export interface QuoteState {
  segment: Segment
  service: ServiceFocus
  finish: QuoteFinish
  packageId: PackageId | null
}

export const NAV_LINKS = [
  { id: 'craft', label: 'Craft' },
  { id: 'build-story', label: 'Build Story' },
  { id: 'before-after', label: 'Before / After' },
  { id: 'packages', label: 'Packages' },
  { id: 'quote', label: 'Get Quote' },
] as const

export const FINISH_TO_QUOTE: Record<FinishId, QuoteFinish> = {
  tan: 'Tan Copper',
  obsidian: 'Obsidian Black',
  emerald: 'Forest Emerald',
}

/** Short code for the configured spec, e.g. RLW-SED-FI-TC. */
export function specCode(q: QuoteState): string {
  const abbr = (s: string) => {
    const words = s.replace(/[^A-Za-z /-]/g, '').split(/[\s/&-]+/).filter(Boolean)
    const code = words.length === 1 ? words[0].slice(0, 3) : words.map((w) => w[0]).join('')
    return code.toUpperCase().slice(0, 3)
  }
  return ['RLW', abbr(q.segment), abbr(q.service), abbr(q.finish)].join('-')
}

export interface EnquiryDetails {
  name?: string
  phone?: string
  car?: string
}

export function buildWhatsAppLink(q: QuoteState, d: EnquiryDetails = {}): string {
  const pkg = PACKAGES.find((p) => p.id === q.packageId)
  const lines = [
    `Hello ${STUDIO.name}! I'd like a quote for my car.`,
    '',
    `Spec code: ${specCode(q)}`,
    pkg ? `• Package: ${pkg.name}` : null,
    `• Car segment: ${q.segment}`,
    `• Service focus: ${q.service}`,
    `• Signature finish: ${q.finish}`,
    d.car ? `• Car make & model: ${d.car}` : null,
    d.name ? `• Name: ${d.name}` : null,
    d.phone ? `• Phone: ${d.phone}` : null,
    '',
    'Please share pricing and the next available studio slot.',
  ].filter((l): l is string => l !== null)
  return `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
}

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

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Stores a callback request in the Supabase `website_enquiries` table via the REST API.
 * Uses the public anon key; the table's RLS policy allows insert only.
 * `return=minimal` matters: with no select policy, asking for the inserted row back would fail.
 * Throws on any failure so the UI never shows a false confirmation.
 */
export async function requestCallback(payload: QuoteState & EnquiryDetails): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Enquiry service is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  }
  const phone = normalizePhone(payload.phone ?? '')
  const issue = phoneError(phone)
  if (issue) throw new PhoneFormatError(issue)
  const pkg = PACKAGES.find((p) => p.id === payload.packageId)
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
      service_focus: payload.service,
      finish: payload.finish,
      package_name: pkg?.name ?? null,
      car_model: payload.car?.trim().slice(0, 80) || null,
    }),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Enquiry insert failed (${res.status}) ${detail}`)
  }
}
