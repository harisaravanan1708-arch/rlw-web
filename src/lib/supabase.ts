import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Null when the environment variables are missing: the form then runs in demo mode instead of crashing. */
export const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null
export const isDemoMode = supabase === null

export interface EnquiryInput {
  name: string
  /** Already normalised by `parseIndianPhone`. */
  phone: string
  carModel: string
  /** Vehicle type chosen in the 3D studio, when the enquiry came from it. */
  carSegment: string
  summary: string
  callbackTime: string
}

/** Accepts 10 digits starting 6-9, optionally written with +91, 91 or a leading 0, plus spaces, dashes or brackets. */
export function parseIndianPhone(raw: string): string | null {
  let digits = raw.replace(/[\s\-()]/g, '')
  if (!/^\+?\d+$/.test(digits)) return null
  digits = digits.replace(/^\+/, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[6-9]\d{9}$/.test(digits)) return null
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

export type SaveResult = { saved: true } | { saved: false; demo: true }

/** Inserts a lead into `website_enquiries` with status `new`. Resolves with `demo` when Supabase is not configured. */
export async function saveEnquiry(input: EnquiryInput): Promise<SaveResult> {
  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 700))
    return { saved: false, demo: true }
  }
  const focus = [input.summary.trim(), input.callbackTime !== 'Anytime' ? `Callback: ${input.callbackTime}` : ''].filter(Boolean).join(' | ')
  const { error } = await supabase.from('website_enquiries').insert({
    customer_name: input.name.trim(),
    phone: input.phone,
    car_model: input.carModel.trim(),
    car_segment: input.carSegment || null,
    service_focus: focus || null,
    status: 'new',
  })
  if (error) throw new Error(error.message)
  return { saved: true }
}
