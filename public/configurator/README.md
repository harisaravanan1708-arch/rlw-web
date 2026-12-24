# Real RLW job photos for the Studio

The 3D Studio stage shows one cabin photograph per material, recoloured in the browser for each colour palette.
To use real photos instead, drop JPEGs in this folder and register them in `src/data/configuratorMedia.ts` under `REAL_PHOTOS`:

    nappa-tan.jpg      ->  'nappa:tan': configuratorPhoto('nappa-tan')

Keys, most specific first: `vehicle:material:palette`, then `material:palette`.
Vehicles: hatchback, sedan, suv, luxury. Materials: nappa, perforated, pu, alcantara. Palettes: obsidian, tan, ivory, espresso.
Use the same camera angle for every photo (landscape, about 16:9, at least 1600px wide) so the hotspot pins land in the right place;
adjust the pin positions in `HOTSPOTS` if your framing differs.
