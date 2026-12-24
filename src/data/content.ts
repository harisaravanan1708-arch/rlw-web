import { PHOTOS } from './photos'

export const STUDIO = {
  name: 'Raja Lining Works',
  region: 'Tamil Nadu, India',
  /** Where every enquiry goes: calls and WhatsApp. */
  phone: '+91 98408 89145',
  phoneE164: '+919840889145',
  whatsapp: '919840889145',
  area: 'Chennai',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=13.0409657,80.2647367',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.916831309302!2d80.26473677554318!3d13.040965713352426!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52662de989a93f%3A0x2a8191b1b430de0e!2sRaja%20Lining%20Works!5e0!3m2!1sen!2sin!4v1798147868258!5m2!1sen!2sin',
  /** Leave empty until confirmed; the footer then asks visitors to request a callback instead. */
  hours: '',
}

export const NAV_LINKS = [
  { label: 'Showroom', id: 'showroom' },
  { label: '3D Studio', id: 'studio' },
  { label: 'Transformations', id: 'transformations' },
  { label: 'Process', id: 'process' },
  { label: 'Enquiry', id: 'enquiry' },
]

export interface Service {
  id: string
  title: string
  blurb: string
  /** Photo path. Empty when the slot is still waiting for a real photo (see `slot`). */
  photo: string
  /** A dedicated file in public/services/, used instead of `photo` once it exists. */
  slot?: string
  /** CSS object-position, so one photograph can frame different details. */
  position: string
  specs: string[]
}

export const SERVICES: Service[] = [
  {
    id: 'seat-covers',
    title: 'Custom Seat Covers',
    blurb: 'Pattern-cut covers made to your exact seats, front and rear.',
    photo: PHOTOS.seats,
    position: '28% 45%',
    specs: ['Nappa-finish, perforated sport, classic PU or suede', 'Foam-backed panels for a snug, crease-free fit', 'Double-stitched seams with heat-resistant thread', 'Patterned around airbag seams'],
  },
  {
    id: 'interior-lining',
    title: 'Full Interior Lining',
    blurb: 'A coordinated cabin: seats, console, armrests and trim.',
    photo: PHOTOS.makeover,
    position: '40% 48%',
    specs: ['Matching leatherette and suede across the cabin', 'Console and armrest wrapping', 'Contrast stitching in your chosen colour', 'Planned as one design, fitted in one visit'],
  },
  {
    id: 'steering-wraps',
    title: 'Steering Wheel Wraps',
    blurb: 'Hand-stitched grip in leather, perforated leather or suede.',
    photo: PHOTOS.steering,
    position: '38% 55%',
    specs: ['Hand-stitched around the rim', 'Perforated leather or Alcantara-style suede', 'Contrast centre marker and stitching', 'Fitted without removing the airbag'],
  },
  {
    id: 'floor-matting',
    title: '7D / 3D Floor Matting',
    blurb: 'Full-coverage, easy-clean diamond-pattern mats.',
    photo: '',
    slot: 'floor-mats.jpg',
    position: '50% 60%',
    specs: ['Moulded to your model’s floor shape', 'Raised edges that hold spills', 'Quilted diamond top layer', 'Non-slip backing'],
  },
  {
    id: 'roof-pillars',
    title: 'Roof & Pillar Re-Lining',
    blurb: 'Fresh headliner and wrapped A, B and C pillars.',
    photo: PHOTOS.roof,
    position: '45% 20%',
    specs: ['Sagging headliners replaced with new fabric', 'A, B and C pillar wrapping', 'Roof beading and door seals refitted', 'Dome light and visor trim refitted'],
  },
  {
    id: 'door-dash',
    title: 'Door Pad & Dashboard Restoration',
    blurb: 'Stitched door pads and restored, UV-protected dashboards.',
    photo: PHOTOS.door,
    position: '62% 45%',
    specs: ['Stitched leatherette door pads', 'Acoustic damping behind the panels', 'Dashboard cleaning and UV-shield conditioning', 'Speaker grilles and trim refitted'],
  },
]

export interface Chapter {
  n: string
  title: string
  body: string
  points: string[]
  photo: string
  position: string
}

export const CHAPTERS: Chapter[] = [
  {
    n: '01',
    title: 'Precision Patterning',
    body: 'Laser-accurate measurements for every seat curve and airbag seam, so each panel is cut for your car and nobody else’s.',
    points: ['Every seat measured and templated', 'Airbag seams mapped before cutting', 'Panels nested to keep the grain consistent'],
    photo: PHOTOS.seats,
    position: '28% 45%',
  },
  {
    n: '02',
    title: 'Hand-Stitched Craft',
    body: 'Double-stitch reinforcement using heat-resistant, breathable automotive leatherette, finished by hand.',
    points: ['Double-stitched load-bearing seams', 'Heat-resistant, UV-stable thread', 'Breathable materials for Tamil Nadu summers'],
    photo: PHOTOS.trim,
    position: '72% 30%',
  },
  {
    n: '03',
    title: 'Showroom Fitment',
    body: 'Zero-wrinkle tension fitting with an OEM-like factory finish, checked panel by panel before handover.',
    points: ['Tension-fitted over fresh foam', 'Clean, factory-style edges and trim', 'Final inspection before delivery'],
    photo: PHOTOS.makeover,
    position: '40% 48%',
  },
]

export interface Transformation {
  id: string
  tab: string
  before: string
  after: string
  beforePosition: string
  afterPosition: string
  /** True when the "before" is the "after" photo given a faded stock look, not a real before photo. */
  stockLook: boolean
  caption: string
}

export const TRANSFORMATIONS: Transformation[] = [
  {
    id: 'seats',
    tab: 'Seat Covers',
    before: PHOTOS.worn,
    after: PHOTOS.seats,
    beforePosition: '62% 50%',
    afterPosition: '28% 45%',
    stockLook: false,
    caption: 'Worn, creased factory leather against diamond-quilted custom covers.',
  },
  {
    id: 'cabin',
    tab: 'Full Cabin',
    before: PHOTOS.makeover,
    after: PHOTOS.makeover,
    beforePosition: '40% 48%',
    afterPosition: '40% 48%',
    stockLook: true,
    caption: 'A coordinated leather and suede cabin with contrast stitching.',
  },
  {
    id: 'steering',
    tab: 'Steering & Mats',
    before: PHOTOS.steering,
    after: PHOTOS.steering,
    beforePosition: '38% 55%',
    afterPosition: '38% 55%',
    stockLook: true,
    caption: 'A suede-wrapped, hand-stitched steering wheel.',
  },
]
