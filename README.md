# Raja Lining Works — showroom site

React 19 + Vite + strict TypeScript, Tailwind CSS v4, Three.js (`@react-three/fiber` + `drei`), Framer Motion, Supabase.
**No prices or currency appear anywhere**; every path ends in a quote or callback request.

```bash
npm install
npm run dev      # http://localhost:5173 (pass --port to change)
npm run build    # tsc -b && vite build
```

## Structure
```
src/
  components/        Navbar, Hero, Studio (3D configurator), BuildStory, BeforeAfter, Services (+drawer), EnquiryForm, Footer
  components/three/  SeatCanvas, SeatModel (procedural seat), GlbSeat (.glb hook), textures
  data/              configurator.ts (steps/materials/palettes), content.ts (services, chapters, before/after), photos.ts
  lib/               supabase.ts, enquiry-context.tsx, scroll.ts
public/images/rlw/   photographs (replace any file with the same name to swap it)
supabase/            schema.sql (idempotent), verify.sql (column/RLS check)
```

## Supabase
Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without them the form runs in **demo mode** (validates, shows the success state, saves nothing). Run `supabase/schema.sql` once, and `supabase/verify.sql` to check the table.
The form inserts `customer_name, phone, car_model, car_segment, service_focus, status='new'`.

## Using your own 3D seat
Put a Draco-compressed `.glb` in `public/models/` and set `VITE_SEAT_GLB_URL=/models/seat.glb`. Materials named `leather`, `seat` or `stitch` are recoloured from the chosen palette. The canvas never captures page scroll (`enableZoom={false}`) and falls back to a photograph where WebGL is unavailable.

## Photographs
Real photography only (no illustrations). The car renders and two cabin renders were supplied; four photos come from Wikimedia Commons under CC licences, credited in the footer and `public/images/rlw/CREDITS.md`. None show RLW's own work: swap in your job photos under the same file names. `scripts/fetch-real-photos.mjs` re-downloads the Commons images.
Before/after tabs 2 and 3 use a CSS "faded stock" filter on the finished photo and say so on the page.
