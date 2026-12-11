# Raja Lining Works: Landing Page

React 19 + Vite + TypeScript + Tailwind v4 + Framer Motion + React Three Fiber + Lenis.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview   # serve dist/
```

## Before launch

1. **Contact details:** `src/lib/brand.ts` → `STUDIO` holds placeholder WhatsApp number, phone, hours and address.
   The six studio kits and their prices live in `PACKAGES` in the same file; every price on the page, in WhatsApp messages and in Supabase enquiries comes from there.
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
  lib/brand.ts                  brand config, 6 studio kits + INR prices, quote options, WhatsApp + Supabase
  lib/motion.ts                 easings, variants, lerp/damp helpers, magnetic hook, scroll helper
  lib/smooth.ts                 Lenis inertial scroll (off under prefers-reduced-motion)
  components/
    Atmosphere.tsx              fixed film grain + architectural grid hairlines
    Cursor.tsx                  desktop reticle cursor with contextual labels (data-cursor)
    useDragYaw.ts               mouse drag-to-rotate for 3D stages
    Navbar.tsx                  glass nav, scroll-spy, magnetic CTA, copper progress hairline
    HeroSection.tsx             3D stage, masked headline, HUD pill, material configurator, scroll cue
    CraftSection.tsx            kit price marquee + craft process
    BuildStorySection.tsx       300vh sticky scrollytelling (3 chapters)
    BeforeAfterSlider.tsx       draggable/keyboard comparison with hotspots
    PackageExplorer.tsx         sticky 3D cabin + kit list; choosing a kit flies the camera to its zone
    QuoteSection.tsx            kit/segment/finish builder, WhatsApp + callback
    Footer.tsx
    SmartImage.tsx              <img> with vector fallback layer
    CarBlueprint.tsx            no-WebGL fallback: red sedan side elevation with the cabin through the glass
    StudioIllustrations.tsx     SVG fallbacks (before/after interiors, stitch macro)
    canvas/
      SceneStage.tsx            WebGL check + ErrorBoundary + context-loss recovery, lazy-loads the scene
      CarInteriorScene.tsx      Canvas, lighting, procedural environment, camera rig
      CabinModel.tsx            procedural multi-zone cabin (roof, pillars, seats, floor, doors, cockpit)
      CarBody.tsx               red sports-sedan shell (extruded profile, glass, wheels); fades to a cut-away
      carProfile.ts             shared side profile used by the 3D shell and the SVG fallback
```

The 3D scene uses no external models or HDRs: all geometry is procedural, and the environment map is built from `Lightformer`s.

Theme: white showroom. Colour tokens live in `src/index.css` (`@theme`); the token named `obsidian` is the page canvas (#F7F8FA), `ink` is text, `crimson` is the accent, `copper-ink` is the AA-contrast tan for text on white. The car is a generic sports-sedan design with no manufacturer badge or name; keep it that way unless you hold rights to a brand's marks.
