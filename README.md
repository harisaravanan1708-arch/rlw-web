# Raja Lining Works: Landing Page

React 19 + Vite + TypeScript + Tailwind v4 + Framer Motion + React Three Fiber.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview   # serve dist/
```

## Before launch

1. **Contact details:** `src/lib/brand.ts` → `STUDIO` holds placeholder WhatsApp number, phone, hours and address.
2. **Callback form → Supabase:** "Request Callback" inserts a row into the `website_enquiries` table. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; set the same two variables on your hosting provider. Without them, the form shows an error and points visitors to WhatsApp.
3. **Photography:** drop images into `public/images/`:
   - `before-stock.jpg`: factory cloth interior
   - `after-custom.jpg`: quilted leather custom interior
   - `craft-detail.jpg`: leather stitching macro

   Until they exist (or if one fails to load), each slot shows a layered SVG illustration, so nothing breaks.

## Structure

```
src/
  App.tsx                       page composition + shared finish/quote state
  lib/brand.ts                  brand config, packages, quote options, WhatsApp link builder
  lib/motion.ts                 easings, variants, lerp/damp helpers, magnetic hook, scroll helper
  components/
    Navbar.tsx                  glass nav, scroll-spy, magnetic CTA, copper progress hairline
    HeroSection.tsx             3D stage, masked headline, HUD pill, material configurator, scroll cue
    CraftSection.tsx            services marquee + craft process
    BuildStorySection.tsx       300vh sticky scrollytelling (3 chapters)
    BeforeAfterSlider.tsx       draggable/keyboard comparison with hotspots
    PackagesGrid.tsx            tilt bento cards → pre-fill quote
    QuoteSection.tsx            segment/service/finish builder, WhatsApp + callback
    Footer.tsx
    SmartImage.tsx              <img> with vector fallback layer
    StudioIllustrations.tsx     SVG fallbacks (seat, interiors, stitch macro)
    canvas/
      SceneStage.tsx            WebGL check + ErrorBoundary + context-loss fallback, lazy-loads the scene
      CarInteriorScene.tsx      Canvas, lighting, procedural environment, camera rig
      SeatModel.tsx             procedural seat, layered flooring, ambient trim
```

The 3D scene uses no external models or HDRs: all geometry is procedural, and the environment map is built from `Lightformer`s.
