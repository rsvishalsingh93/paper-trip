# South India, slowly

An authored pop-up paper journey, built on [Papertrails by xikhar](https://github.com/xikhar/papertrails) (MIT). Three.js, Vite, local textures and a pinned Three.js ES module from jsDelivr; no storage, audio or server dependency.

```sh
npm install
npm run dev
npm run build
npm run preview
```

`dist/` is the complete static deliverable. Its entry point is `dist/index.html`; keep the asset paths relative and preserve `dist/LICENSE`. The two plan links are `#with-gokarna` and `#without-gokarna`. Playback lasts about 78 / 68 seconds, holds at home, and restarts on a tap. Any tap pauses/resumes. Space also works. Reduced motion shows one still per itinerary card.

## Change the trip

Edit **`public/trip/journey.json`**. It holds stops, their map positions and elevations, both plans, dates, leave/reach times, distances/durations, nights, screen durations, scenery, custom road control points, terrain heights, sea, terrace/rail placements and landmarks. No itinerary is embedded in the rendering code.

Positions use `[x, height, z]`, in paper-world units. The terrain profile maps x to height; an optional `hillSlope` gives a hill its cross-slope. `paths` maps `from-to` IDs to `[x,z]` control points. Omit a path for an ordinary gently curving road. Flight arcs join stop positions automatically. To make another journey, supply the same JSON structure with different stops and world layout, then build. Elevation in metres is printed information; the geometric heights are deliberately exaggerated for the paper miniature.

`world.zones` supplies the front/back scenery pools, sizes and paper colours. `world.landmarks` entries are `[artKey,x,z,height,optionalFallback]`. Art keys may be semantic names from the packed atlas, `sheet-family-N`, or Papertrails sprite IDs. `world.hideByPlan` hides scenery in the unused branch. The little card prints only the active leg or stay.

## Repack incoming art

```sh
npm run pack-art
```

The command reads `../art/sheet-*.png` and matching `.txt` lists, chooses the most recently modified version of each sheet, cuts the 4 × 3 grid, flood-fills only exterior white, preserves enclosed whites and thin details, trims each item and packs `public/trip/atlas.webp` plus `atlas.json`. Each item has a descriptive name and a stable grid alias. `npm run build` also repacks automatically. No source art outside this folder is modified.

The build uses the hills, forest, coast, transport, city, landmarks, nature and props sheets. Generic trees, rocks, birds, cows and clouds also use Papertrails. Unused engine and geometry sources are retained for reference; the active trip uses the supplied atlases and Papertrails sprites. The traveller uses the supplied taxi print and paper-plane print, with geometric folds, banking and suspension motion.

## Verification

With `npm run preview` serving port 4273:

```sh
npm run verify
npm run contact
```

These use the installed **Google Chrome Beta**, headless WebGL/SwiftShader, including 390 × 844 device emulation. Verification covers both plans and deep links, pause/resume/replay, storage denial, reduced-motion stillness, desktop rendering, console/network errors, licence and file-size limits. `contact.png` is the single eight-frame phone contact sheet. `?t=13.5` opens a paused preview at a time; `window.__journey.seek(seconds)` provides deterministic frame inspection.

The original MIT engine sources are retained for editing. The production bundle retains its paper materials, spring hinges, lights and depth post-processing, with regional trip lighting; endless terrain, games, original UI, audio, model files and unused art payloads are excluded from the build.

The latest available `sheet-hills.png` is preferred over the earlier `sheet-hills-v1.png` when repacking.

The publishing build is deliberately readable: `dist/index.html`, `dist/app.js` (unminified, under 150 KB), `dist/app.css`, and static JSON/images. Its sole external runtime dependency is `https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js` (and that module’s relative core import). `src/render/journey-look.js` owns the dawn, hill, forest, coast, evening and night palettes. Terrain shelves, camera choreography and regional paper performances are deterministic functions of the trip clock. No playback text appears while running; paused playback shows only a small pause mark. Contact-sheet seeking suppresses that mark.

The Nilgiri climb uses six authored U-turns and a wider three-quarter camera, with its framing and bend centers in the trip JSON. Small foreground prints are grouped into patches so the denser hill, summit and Delhi pages stay lean. Delhi uses local India Gate / flat-roofed paper geometry plus the supplied fort, mosque and airport cards. The flight camera transitions from a city departure view to fields and approaching hills below the plane. `npm run verify` also checks four bend centers fit above the phone card and that the taxi is turning in the contact moment.
