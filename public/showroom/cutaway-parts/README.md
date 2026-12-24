# Showroom stage media

- `hero-car.webp` — the full car, side-on, with a transparent background (16:9, 2500px wide). Replace it with your final studio render
  (PNG or WebP with alpha, 16:9, 2500px or wider) and update `HERO_CAR` in `src/data/showroomMedia.ts` if the name changes.
  A render on pure black also works with `blend: true`. The shipped file is one of the supplied renders, cut out from its black
  background; it is not an RLW job photo.
- `cutaway-parts/` — optional per-part cutaway / exploded renders (`seat`, `steering`, `mats`, `roof`, `door`), full frame, same framing
  as the hero car. Register them in `CUTAWAY_PARTS`; each fades in over the car when that part is focused.
- Optional scroll-scrubbed video: put an MP4/WebM here and set `HERO_VIDEO`.
- If your render is framed differently, adjust `CAR_CENTRE`, `CAR_SCALE` and the `ZONES` points (fractions of the car image).
