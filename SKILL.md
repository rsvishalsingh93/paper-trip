---
name: paper-trip
description: Use when asked to plan a trip, itinerary, holiday or trip options for any place, and to show it. Outputs the trip as a pop-up paper world page (Papertrails engine + our art sheets) that the traveller rides through, with a small card per leg or stay. Holds the fixed format, the build steps and the pitfalls; what each scene shows is the agent's choice.
---

# Paper trip

The trip becomes one static page: a pop-up paper world, built on [Papertrails](https://github.com/xikhar/papertrails)
(MIT), that a taxi, train or paper plane rides through stop by stop while the world folds up around it.
Finished example: `examples/south-india/` (its `contact.png` is the quality bar, Papertrails' own
`template/screenshots/` the higher one).

## Steps

1. **Plan the trip for real.** Live flight times, drive times and distances, stays, dates. Offer choices as plans
   (one `#plan-name` each). Facts on the card must be true.
2. **Copy `template/`** to a work folder. Write `public/trip/journey.json` (shape: `examples/south-india/journey.json`,
   explained in `template/README.md`): stops, plans, legs, and the world layout of each stretch.
3. **Art.** Use Papertrails' atlas plus our sheets in `art/` (transport, city, landmarks, nature, props for any trip;
   hills, forest, coast for South India). For anything a place needs that isn't there, make a new sheet: 4 x 3 grid of
   12 items, plain white background, front view, no shadows or text, `art/style-ref.png` attached as the style, prompt
   shaped like `art/sheet-*.txt`. Save it as `art/sheet-<name>.png` + `.txt`, then `npm run pack-art`.
4. **Build, look, fix.** `npm run build`; render phone stills (390 x 844) at the key moments, compare them with the
   Papertrails screenshots, fix, repeat. Publish `dist/`.

## Fixed format

- Phone first (390 x 844 portrait), desktop also works.
- One small paper card. A leg: mode, day and date, leave time and place → reach time and place, km or flight time.
  A stay: place, nights, dates. Nothing else on screen but the title and the plan switch.
- Plays itself on open (about 60-90 s), a tap pauses and resumes, holds on the last stop, a tap replays.
  `prefers-reduced-motion` gets still frames.
- Static files, relative paths, three.js pinned from jsDelivr, our code in one readable `app.js`, no storage.
  Keep Papertrails' `LICENSE` and the credit line "paper engine: Papertrails by xikhar".

## Yours to decide

Everything about what the world shows: which details, animals, people, landmarks, weather, light, camera moves, the
moments that make each place unmistakable and alive. Go further than this list ever could.

## Pitfalls we hit

- **Not Papertrails-level:** flat clip-art, kids' cartoon looks and a tilted "board" diorama were all rejected.
  Paper cards, real light, depth blur, dense layers.
- **One haze over everything:** give each stretch its own light (cool hill morning, deep forest green, bright coast).
- **Flat ground:** bare paper reads as unfinished. Fill with small cards in layers, front to back.
- **Hills that don't rise:** a mountain road needs a raised landform with stacked U-turn hairpins, not a zigzag line.
- **Wrong-place pieces:** generic European houses in an Indian city. Every place gets pieces true to it.
- **Tiny vehicle, empty sky:** the plane is about a quarter of the phone width, with land below.
- **Clutter at arrivals:** keep the foreground clear when a place is revealed.
- **Booking-site creep:** prices, tips and day lists on screen kill the magic.
- **Art sheets:** one image job at a time; a leftover draft in the prompt box scrambles the prompt; check every sheet
  before packing.
- **Checking:** headless Chrome won't go below 500 px wide, so use device emulation for the phone. Review by stills;
  don't read the built bundle into context.
- **Tweaks stay tweaks:** when asked to change something, change it inside the existing world; never swap the concept.
