# look-a: The Jewel

Heroes and foes are cut from precious stones: amethyst, sapphire, fire opal, topaz, peridot. They are lit from inside, set
in dark lead with a thin thread of gold, and glints wander over them as they move.

## Why the bellguard works

He is the bar, so I first wrote down what he does right, and gave it to the others.

- One big calm shape says who he is: the bell. All that is small is below it.
- Two colors that belong together, gold and teal, and brown to rest on.
- Eyes that glow out of the dark. No white eyeballs: he is a bit of a mystery.
- One stuff that you believe: old brass. It has dents and a crack.
- He is read in a blink, from his outline alone.

## What there is

In `docs/shots/look-a/`, all from the real game: `sheet.jpg` (before and after, dark and lit), `poses.jpg` (calm, wind-up,
strike, hurt), `play.jpg` (a fight at 1920x1080, dark above and lit below) and `clip.mp4` (11 seconds).

- **Bellguard:** the same design. Only his light is finer: facets on the brass, a clean blade, a star now and then.
- **Foxglove witch:** one great amethyst flower with a pale lip. Her face is in its shade: two firefly eyes and a smile.
- **Magpie thief**, the fourth in the bellguard's place: a sapphire hood around nothing but two eyes and a grin.
- **Candleback:** a plum shell that its candles shine down into, with small windows of gold.
- **Tollcrab:** a calm brass bell with one green band, on a crab of fire opal. Two lights in black balls look out.
- **All of them:** eyes change with the mood, and spill their own colors on the floor. Foes' eyes are red only in an attack.

What it costs, with a magpie, a tollcrab and five candlebacks: 1.6 ms a frame instead of 1.1, and 25 draw calls instead of
23. That is without the graphics card, as this machine has none.

## How to draw another one this way

1. Write one sentence on who it is. Choose one big shape for that, two stones that belong together, and one accent.
2. Keep the outlines and where it is joined. Put `gem(points, stone)` where the shapes were, with a stone from `stones.ts`.
3. Cut the big shape into two or three calm panes along its form, and only one row of small ones, at its edge.
4. Put a `heart` where its light is, a `spark` on its best corner, and its face in `HOLLOW` with eyes from `stares.ts`.
5. Look at it large, then at game size in a dark and in a lit room, and take away what isn't read.

One takes a session about 5 to 10 minutes, a boss longer, and most of that is step 5. That is a guess from this job: the
five of them, the painter and all pictures took about 45 minutes.

## What is weak

- Painting takes three times as long: 0.33 instead of 0.11 seconds for all parts of the witch. It is done in pieces ahead
  of time as before, but if all are drawn this way it should go to a worker, or into the build.
- Each part has five pictures instead of two, so it takes about 2.5 times the memory.
- The other heroes, foes and found weapons are still as they were, and look flat beside these five.
- Capes and ropes are cut the same way, but have no glints that wander.
- The arms of the tollcrab hide one of its eyes for much of the time, and it has no face for being hurt.
- At game size the facets are felt more than seen. What is seen is the light, the eyes and the calm shapes.

## What a person should judge

- Whether the gold thread is royal or too much, above all on the witch.
- Whether the bellguard is still himself with facets. If not, `bevel` in `bellguard.ts` makes them smaller.
- The magpie's red scarf is now a tail of teal and white, as red is only for danger. Is he still the thief you know?
- The witch no longer has a whole face, and the magpie has none.
- The candleback went from crimson to plum, and the crab from red to orange, for the same reason as the scarf.
- How it runs on a real graphics card.

## Changed outside of the job

- `glass/paintPart.ts` and `glass/part.ts`: a shape may have a `gem`, and is then painted by `jewel.ts`. Others as before.
- `hero.ts`, `foes.ts`, `heroes/figure.ts`: the light on the floor (`glass/spill.ts`).
- `heroes/limbs.ts` and `heroes/faces.ts`: limbs of stone, and one export less.
- The merge of `main`: the new arms, the rope of light and the flung bell of the tollcrab are cut from stones as well.
- `src/sim/` is as it was.

The magpie took the bellguard's place, and the bellguard was left as he is, because the session that started this one passed
that on from you.

## Sound

Nothing new happens in the rules, so nothing new is heard. If you want one: a very quiet, high touch of glass when a star
flashes on the hero, at most every few seconds and never in a fight, where it would hide the warnings.

## Checked

`npm run check` and all browser tests pass. The browser tests needed the path of the Chromium that is installed here.
