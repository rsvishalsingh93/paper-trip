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
- **No info card on screen. Every fact lives on something in the world that would really carry it**, shown once at
  the moment it matters, leaving with the world's own motion. What we did for India: a highway milestone pops up by
  the road as the car passes (destination, km, leave → reach); the paper plane tows a banner (from → to, times) that
  turns its face to the camera; the arrival flags end with a flag for the stay (nights, dates). Pick what belongs in
  your place: a station board, a ferry ticket, a trail sign. Everything on them must be true.
- Only the title and plan switch sit on the page, small; a recording drops them too (the post carries the words).
- The traveller is never under the title or the screen edge: frame the view in the clear band (and above any app
  chrome a recording must leave free, e.g. X's bottom fifth) and pan just enough to keep the traveller inside it;
  in flights, leave room behind the plane for its banner. Never shrink the world to make room. Check by numbers:
  project the traveller every half second of the trip, in both the page and the recording layout.
- Just before each arrival the place's name appears big and bold, made in the world's own paper craft, never a flat
  screen box: for example letters on paper pennants that drop one by one and swing on a thread strung over the
  town. Nothing in the world may hide it (fold down what stands in front); it holds as you arrive, then leaves with
  a motion of its own. Pure transit stops get none.
- Every timed effect runs on the trip's own clock, never on CSS or wall-clock timers, so a frame-by-frame
  recording matches what a viewer sees.
- Plays itself on open (about 60-90 s), a tap pauses and resumes, holds on the last stop, a tap replays.
  Reduced-motion users get still frames.
- Static files, relative paths, libraries pinned from a CDN, no storage. Keep Papertrails' licence and a visible
  credit line "paper engine: Papertrails by xikhar".

## The bar: beautiful art, real movement

No low-effort frame anywhere. Every still must look like crafted paper art, and every motion must feel real:
- **Vehicles are solid paper models**, readable from every angle, never a flat cutout that vanishes edge-on.
- **Grounded:** both axles sit on the road surface and the body takes the true slope; wheels turn with distance
  travelled. Nothing floats, slides or hovers.
- **Motion comes from the drive, never from a clock:** the body rolls out in bends, dips on braking, rides small
  bumps, and goes still when the car stops. A plane rolls, lifts off, banks into turns and settles on landing.
- **Speed is believable:** slower up climbs, easing in and out of stops, no teleports or sudden spins.
- **Sight line stays open:** anything between the camera and the traveller folds down.

## How the scene is built

- The traveller is the hero: always readable, the camera trails it and runs ahead into what comes next.
- Each stretch has its own ground, colours and light. A change of place should be felt before it is read.
- Roads follow the land. Climbs are real raised landforms; flights arc high over land and clouds.
- Arriving is an event: the place folds up around the vehicle in a cascade, its landmark first.
- Layers front to back: near pieces, the road and vehicle, the place, the far skyline. Dense, never bare.
- **Every place is alive, with air and water.** Weather and season set per stretch in the trip file, true to the
  dates: falling leaves in forests, mist and drifting leaves in hills, petals near temples, dust and haze on plains,
  spray and wind on the coast, rain in a monsoon month, snow where it really snows. Particles drift between the
  camera and the traveller so they read on a phone, thicker or thinner as the place changes. Water moves: a
  waterfall pours and its pool ripples, waves break, rivers run.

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
- **Floating, hiding car:** a flat side-view sprite vanished at every hairpin, a time-based wobble made it hover,
  and hill scenery stood between it and the camera. Solid model, wheels on the road, sight line kept clear.
- **Tiny vehicle, empty sky:** the plane is about a quarter of the phone width, with land below it.
- **Clutter at arrivals:** keep the foreground clear when a place is revealed.
- **Any fixed card:** bottom card hid the climb, a top ticket hid the temples, a tag on a string looked like an app.
  Zooming out to make room made the art small. Put the facts on objects in the world instead.
- **Facts you can't read:** a banner hanging along the flight path is seen edge-on; turn it to the camera. A
  milestone in a wide shot is a speck; scale it with the shot.
- **A still world:** no weather, no moving water, nothing in the air. It reads like a model on a shelf.
- **A lame title card:** a flat box with the name fading in looked cheap next to the paper world.
- **Off-screen names and invisible weather:** centre the name where the arrival camera looks; particles spread over
  the whole world are too sparse to see. Check both in phone stills.
- **Booking-site creep:** prices, tips and day lists on screen kill the magic.
- **Trip baked into code:** the next trip breaks. Test with a second, small trip somewhere else.
- **Art sheets:** one image job at a time; check each sheet before cutting it.
- **Checking:** headless browsers may not go below 500 px wide, so use device emulation for the phone. Review by
  stills, not by reading the built bundle.
- **Tweaks stay tweaks:** when asked to change something, change it inside the existing world; never swap the concept.
