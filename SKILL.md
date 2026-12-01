---
name: paper-trip
description: Use when asked to plan a trip, itinerary, holiday or trip options for any place, and to show it. Outputs the trip as a pop-up paper world page built on Papertrails, which the traveller rides through stop by stop, with a small card per leg or stay. Holds the format, how to construct the scene, the art kit and the pitfalls; the code and what each scene shows are the agent's own.
---

# Paper trip

The trip becomes one static web page: a pop-up paper world that a car, train, boat or paper plane rides through,
stop by stop, while the world folds up around it. You write the code yourself on top of
[Papertrails by xikhar](https://github.com/xikhar/papertrails) (MIT). This folder gives you only the look to hit
(`examples/`), the art kit (`art/`) and these notes.

## Build it

1. **Plan the trip for real.** Live flight times, drive times and distances, stays, dates. Real choices become
   separate plans the viewer can switch between. Everything on a card must be true.
2. **Start from Papertrails** (clone it, read its README and `src/`). Keep its renderer, paper materials, lighting,
   depth blur and fold-up springs: they make the look. Replace its endless random walk with an authored route.
3. **Keep the trip in data, never in code.** One trip file holds the stops, plans, legs and stays, and the world
   for each stretch (ground shape, colours, light, scenery, landmarks, what moves and how). The code must work for
   any trip file: no place names, coordinates, art positions, dates or months written into it.
4. **Art.** Use Papertrails' own atlas plus the sheets in `art/`. Anything a place needs that isn't there, make: a
   4 x 3 grid of 12 items on plain white, front view, no shadows or text, with `art/style-ref.png` attached as the
   style and a prompt shaped like `art/sheet-*.txt`. Cut the sheet into pieces by flood-filling the outer white,
   keeping enclosed whites and thin details.
5. **Look, compare, fix.** Render phone stills (390 x 844) at the key moments, put them next to `examples/` and the
   Papertrails screenshots, fix the gaps, repeat until they hold up side by side.

## Fixed format

- Phone first (390 x 844 portrait); desktop also works.
- One small paper card. A leg shows mode, day and date, leave time and place → reach time and place, km or flight
  time. A stay shows place, nights and dates. Nothing else on screen but the title and the plan switch.
- Plays itself on open (about 60-90 s), a tap pauses and resumes, holds on the last stop, a tap replays.
  Reduced-motion users get still frames.
- Static files, relative paths, libraries pinned from a CDN, no storage. Keep Papertrails' licence and a visible
  credit line "paper engine: Papertrails by xikhar".

## How the scene is built

- The traveller is the hero: always readable, the camera trails it and runs ahead into what comes next.
- Each stretch has its own ground, colours and light. A change of place should be felt before it is read.
- Roads follow the land. Climbs are real raised landforms; flights arc high over land and clouds.
- Arriving is an event: the place folds up around the vehicle in a cascade, its landmark first.
- Layers front to back: near pieces, the road and vehicle, the place, the far skyline. Dense, never bare.

## Yours to decide

Everything about what the world shows: which details, animals, people, landmarks, weather, light, camera moves,
the moments that make each place unmistakable and alive. Go further than this list ever could.

## Pitfalls

- **Below the bar:** flat clip-art, kids'-cartoon looks and a tilted "board" diorama all fell short. Paper cards,
  real light, depth blur and dense layers are the standard.
- **One haze over everything:** every stretch looks the same. Give each its own light.
- **Bare ground:** reads unfinished. Fill with small cards in layers.
- **Hills that don't rise:** a zigzag line on flat ground isn't a mountain road. Raise the land; stack the bends.
- **Wrong-place pieces:** every building, plant and animal must belong to the place it stands in.
- **Tiny vehicle, empty sky:** the plane is about a quarter of the phone width, with land below it.
- **Clutter at arrivals:** keep the foreground clear when a place is revealed.
- **Booking-site creep:** prices, tips and day lists on screen kill the magic.
- **Trip baked into code:** the next trip breaks. Test with a second, small trip somewhere else.
- **Art sheets:** one image job at a time; check each sheet before cutting it.
- **Checking:** headless browsers may not go below 500 px wide, so use device emulation for the phone. Review by
  stills, not by reading the built bundle.
- **Tweaks stay tweaks:** when asked to change something, change it inside the existing world; never swap the concept.
