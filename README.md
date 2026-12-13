# Raja Lining Works: Studio Landing Page

A full-screen, four-stage studio configurator: **Exterior Tone → Cabin & Kits → Craft Compare → Book Studio**.
React 19 + Vite + TypeScript, plain CSS, and a small `requestAnimationFrame` engine. No animation or 3D libraries.

The studio is enquiry-only: the site shows no prices anywhere.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → dist/
npm run preview   # serve dist/
```

## Before launch

1. **WhatsApp number:** `src/lib/brand.ts` → `STUDIO.whatsapp` is a placeholder.
2. **Callback form → Supabase:** "Request Studio Callback" inserts into `website_enquiries` (`supabase/schema.sql`). Copy `.env.example` to `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, and set the same on your hosting provider. Without them the form points visitors to WhatsApp.
3. **Real photography:** see below. Check the craft claims in `PACKAGES[].pins` and `HOTSPOTS` against what the studio actually does.

## Artwork

`public/images/rlw/` is built by `node scripts/build-assets.mjs` (uses headless Chrome; set `CHROME_PATH` if needed). It is not all photography:

| Files | What they are |
|---|---|
| `car-side-*`, `car-top-view*` | Supplied studio renders, cut out onto white (copper is colour-graded). Not real vehicles. |
| `pkg-01`, `pkg-04` | Supplied cabin renders. Not the studio's own jobs. |
| `pkg-02`, `pkg-03`, `pkg-05`, `pkg-06` | Drawn illustrations (`scripts/illustrations.mjs`), labelled "Illustration" on screen. |
| `before-stock`, `after-rlw` | One render colour-graded two ways, labelled on screen as a simulated preview. |

Replace any file with a photo of the studio's own work under the same name. For pkg-02/03/05/06 also set `illustration: false` in `src/lib/brand.ts`; after replacing the before/after pair, update the labels in `src/studio/Compare.tsx`. Re-running the script overwrites replaced files.

## Controls

Only the stage tabs and "Next Step" change stage. Mouse wheel, swipe and arrow keys move through the options inside the current stage (paint tone, package, comparison slider).

## Structure

```
src/
  App.tsx              stage and selection state
  lib/brand.ts         paints, packages, WhatsApp link, phone rule, Supabase insert
  studio/
    engine.ts          rAF tweens, easing tables, latest-request-wins queue
    stage.ts           camera, hub iris, circle reveals, wipes
    geometry.ts        measurements of the side renders
    Header / Scene / Compare / Finish
    StudioImage.tsx    image with a drawn fallback
```
