# Tidy draw: src/draw, src/sound and the scripts for films, sheets and sounds

Nothing that is seen or heard has changed. `src/` has 155 lines less. With the new tool, the scripts have 190 more.

## What the survey found
Long copies are rare: a search for copies found 15, or 0.07% of the lines. What is made again and again is small: an oval, a pair of
eyes, a star, how something begins softly. Each session wrote its own, as it didn't know of the one that was there.

## What was made one
- **`npm run prints keep` before a tidying, and `npm run prints` after it,** tell in half a minute which glass, pose, color, sound or
  room has other numbers than before. It needs no browser. It can't see what is drawn from a run, as effects are.
- **`round()`** in `glass/brush.ts` is a closed oval. Over 200 times that was `ring(...).slice(0, 24)`.
- **Eyes and mouths of foes:** `lamps()` in `foes/lamps.ts` for 12 more foes, and `mouthAt()` in `foes/pieces.ts` for 6.
- **Outlines:** `starOf`, `flipped` and `box` are in `glass/shapes.ts`. 12 files had a star of their own.
- **Sums:** `chance`, `smooth`, `mix` and `clamp01` are in `between.ts`, and `easeOut` is in `pose.ts`. 13 files had them again.
- **Films:** `scripts/film/stage.ts` has `gameOf`, `standAt` and `pressesOf`, which 18 files of scenes had copied.
- **`clear` and `why`** look at the same small picture, in `scripts/film/tv.ts`. The stars of page plates and a fish are shared too.

## How it was proven
None of 10,768 prints changed against `main` as it was when I began. All 639 films were played without drawing, up to 400 steps each,
with the same runs. The sheets of all foes and things are byte for byte the same. `clear` and `why` waver a little from run to run,
with the old code as well, so their sums were compared on 300,000 pixels: all equal.

## Left alone, as open branches change them
- `ring(...).slice(0, 24)` is still in `hatboa`, `flue`, `washLine` and the heroes miller, angler, beekeeper and grandmother.
- `chance` is still written out in `foes/comeApart.ts`, `effects/look.ts` and `sparks/sparks.ts`.
- `film/scenes.ts` (1,842 lines, changed 100 times) and `draw/shots.ts` (1,224 lines) need it most. All sessions meet there.

## What I would do next
1. Split `film/scenes.ts`: one file for each kind of scene, and only the list left in it. Then the same for the pictures in `shots.ts`.
2. Finish the list above once those branches are in: an hour's work with the prints.
3. Mend two things that I found and left: the film `rebound` fails on `main` ("Room 1 has no door 2"), and `npm run clashes` stops at a
   branch with no common history ("refusing to merge unrelated histories"), at least in a cloud VM.

## For AGENTS.md
- Under "Working here": "`npm run prints keep` before you tidy `src/draw/` or `src/sound/`, and `npm run prints` after it, tell what changed."
- Under "Code": "Look in `glass/shapes.ts`, `glass/brush.ts`, `foes/pieces.ts`, `between.ts` and `pose.ts` before you write a shape or a sum."
