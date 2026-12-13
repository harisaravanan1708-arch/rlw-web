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
3. **Your own photography:** see below. Check the craft claims in `PACKAGES[].pins` and `HOTSPOTS` against what the studio actually does.

## Photographs

`node scripts/fetch-real-photos.mjs` downloads and verifies everything in `public/images/rlw/` (the car cut-outs need Chrome; set `CHROME_PATH` if needed). **None of these pictures show the studio's own work.**

| Files | Source |
|---|---|
| `car-side-*`, `car-top-*` | Supplied studio renders, cut out onto white (copper is colour-graded). |
| `pkg-01`, `pkg-04`, `pkg-05`, `after-rlw` | Supplied cabin renders. |
| `pkg-02`, `pkg-03`, `pkg-06`, `before-stock` | Photographs from Wikimedia Commons under Creative Commons licences. They show other makers' cars and logos. |

The Creative Commons licences require attribution: the credit shown on screen and in `public/images/rlw/CREDITS.md` must stay while those pictures are used.

To use a photo of the studio's own work, overwrite the file under the same name, then remove its entry from `src/lib/photo-credits.json` and from the fetch script (which would otherwise overwrite it). After replacing the before/after pair with a real job, update the labels in `src/studio/Compare.tsx`.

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
    Credit.tsx         photo attribution
    StudioImage.tsx    image with a photo fallback
```
