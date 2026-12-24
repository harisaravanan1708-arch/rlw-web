# RLW showcase media

The car showcase (Studio section) is one 16:9 frame, **1672 × 941**. Every pin, callout and clip is placed as a percentage of that frame
(`src/data/rlwHotspots.ts`), never of the screen.

After you add or change files here, run **`npm run media`** (it also runs on `npm run dev` and `npm run build`). It writes `media.json`,
which tells the page what exists, so nothing is probed with 404 requests. Missing slots are listed in the browser console as `[RLW media]` warnings.

## Detail photographs: one unique image per job

PNG, 16:9, **1672 × 941 minimum** (2688 × 1512 recommended). Shown full-bleed when a visitor clicks a pin. Do not reuse one photo for two jobs.

| File | Job | Shown today |
|---|---|---|
| `01-seats-detail.png` | Custom Seat Covers: contoured dual-tone leatherette, front and rear | Reference render (`pkg-01`) |
| `02-steering-detail.png` | Steering Wheel Wrap: close-up of hand-stitched perforated leather | Reference photo (`pkg-06`, credited in the footer) |
| `03-mats-detail.png` | 7D / 3D Floor Matting: footwell with diamond-stitched mats | **Empty: "Detail photo coming soon" placeholder** |
| `04-doorpad-detail.png` | Door Pad Detailing: stitched armrest and insert panel, angled | Reference photo (`pkg-03`, credited in the footer) |
| `05-roof-detail.png` | Roof & Pillar Re-Lining: upward cabin angle, headliner and A/B/C pillars | Reference photo (`pkg-02`, credited in the footer) |

A reference photo is a different picture for each job, flagged on screen, and is replaced the moment the real file exists.

## Hover clips (optional)

Per job, two MP4s: `NN-<job>-forward.mp4` and `NN-<job>-reverse.mp4` (`01-seats`, `02-steering`, `03-mats`, `04-doorpad`, `05-roof`).

- H.264, `yuv420p`, no audio, **1672 × 941**, 24 or 30 fps, 1 to 2 seconds, `-movflags +faststart`.
- Opaque full frames: the studio, platform and car together, because they are drawn onto one canvas over the base render.
- **Forward** starts on the neutral full car and ends on the pose (camera pushed towards the job). **Reverse** is the exact reverse, so the two meet at the same frames.
- Render them from the **Pearl White** car (`CLIPS_FINISH` in `rlwHotspots.ts`). Clips only play while Pearl White is shown, so frames always match.
- Both files must exist for a job to use clips. Without them that job uses the spotlight fallback.

Handoff rules (already built in `HoverMedia.tsx` and `src/lib/poseController.ts`): frames are drawn only after decoding, the last frame is held between clips,
a forward clip finishes before it reverses, a reverse finishes before another job starts. `npm run test:pose` checks this logic.
Reduced motion skips clips entirely.

## Cars: `cars/car-<finish>.webp`

Transparent cut-outs of the car, 2560 × 1440, one per finish (`pearl`, `obsidian`, `crimson`, `copper`). Replace any file with the same name, or point
`src` in `FINISHES` at a full 1672 × 941 studio render. Regenerate the current ones with `node scripts/build-assets.mjs cutout`.

## Notes

- Nothing here shows RLW's own work yet. Replace the detail slots with real job photography before launch.
- No prices or currency appear in this media or its captions.
