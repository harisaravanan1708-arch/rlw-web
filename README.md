# Raja Lining Works — showroom site

React 19 + Vite + strict TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger), Lenis, Framer Motion, Supabase. Luxury-pavilion theme: obsidian and sculptural white with brushed-silver hairlines. No 3D library and no illustrations.
**No prices or currency appear anywhere**; every path ends in a quote or callback request.

```bash
npm install
npm run dev      # http://localhost:5173 (pass --port to change)
npm run build    # tsc -b && vite build
```

## Structure
```
src/
  components/        Navbar, Hero, Studio (pinned part explorer), CarStage, PartPanel, Turntable, BuildStory, BeforeAfter, Services (+drawer), EnquiryForm, Footer
  data/              configurator.ts (parts, materials, palettes), showroomMedia.ts (car, zones, cutaways), configuratorMedia.ts (detail photos), content.ts
  lib/               motion.ts (Lenis + GSAP), supabase.ts, enquiry-context.tsx, recolour.ts, useCabinPhoto.ts
public/rlw-media/     the Studio showcase: detail photos, hover clips, cars (see its README for exact names and sizes)
public/showroom/      hero-car.webp and cutaway-parts/ (drop final renders here; see its README)
public/configurator/ real RLW job photos for the part detail cards (see its README)
public/images/rlw/   photographs (replace any file with the same name to swap it)
supabase/            schema.sql (idempotent), verify.sql (column/RLS check)
```

## Supabase
Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without them the form runs in **demo mode** (validates, shows the success state, saves nothing). Run `supabase/schema.sql` once, and `supabase/verify.sql` to check the table.
The form inserts `customer_name, phone, car_model, car_segment, service_focus, status='new'`.

## The part explorer
The full car sits on a dark turntable. Five callouts (seat covers, steering wrap, floor matting, roof and pillars, door pads) lead to pins on the car. On desktop the section pins and scroll scrubs through the zones; everywhere, click a callout, pin or row to zoom to that part, dim the rest and open its options (material, colour and stitch). "Lock This Spec & Enquire" writes the vehicle and every selected part into the enquiry form.
To use final renders, replace `public/showroom/hero-car.webp` and optionally register per-part cutaway renders in `CUTAWAY_PARTS` (`src/data/showroomMedia.ts`). The Studio showcase reads `src/data/rlwHotspots.ts` (pin positions in percent of a 1672:941 frame, one unique detail photo and optional forward/reverse clip per job); media slots are described in `public/rlw-media/README.md`.
The small detail photo in each part's panel is a cabin photograph recoloured in the browser for the chosen palette; register real photos in `REAL_PHOTOS` (`src/data/configuratorMedia.ts`).

## Photographs
Real photography only (no illustrations). The car renders and two cabin renders were supplied; four photos come from Wikimedia Commons under CC licences, credited in the footer and `public/images/rlw/CREDITS.md`. None show RLW's own work: swap in your job photos under the same file names. `scripts/fetch-real-photos.mjs` re-downloads the Commons images.
Before/after tabs 2 and 3 use a CSS "faded stock" filter on the finished photo and say so on the page.
