import { STUDIO } from '../data/content'

/** Every enquiry route (call, WhatsApp, directions) is built from STUDIO so there is one number to change. */
export const telLink = `tel:${STUDIO.phoneE164}`

export function whatsappLink(lines: { name?: string; phone?: string; car?: string; summary?: string } = {}) {
  const parts = ['Hello Raja Lining Works, I would like a quote.']
  if (lines.name?.trim()) parts.push(`Name: ${lines.name.trim()}`)
  if (lines.car?.trim()) parts.push(`Car: ${lines.car.trim()}`)
  if (lines.phone?.trim()) parts.push(`My number: ${lines.phone.trim()}`)
  if (lines.summary?.trim()) parts.push(`Interested in: ${lines.summary.trim()}`)
  return `https://wa.me/${STUDIO.whatsapp}?text=${encodeURIComponent(parts.join('\n'))}`
}
