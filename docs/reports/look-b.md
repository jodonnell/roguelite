# Look B: the painted window

Each character is still leaded glass, but painted as the old masters painted it: round forms lit from the upper right,
hatching and folds in the shadow, engraved ornament, and lead that swells and thins like a drawn line.
See `docs/shots/look-b/`: `heroes` (now), `sheet` (before and after), `poses`, `play` (three fights) and `fight.mp4`.

## Why the bellguard works

1. **One big calm shape** says who he is: a bell with feet. You know him from his outline alone.
2. **Two colors that belong together**, gold and teal, and nothing else that shouts.
3. **Eyes that glow out of the dark.** No white cartoon eyes: there is somebody in there, and you don't know who.
4. **A material one believes:** bronze, with a rim, a chip and a loop to hang it by.
5. **Few panes**, and small ones only at the rim, where the eye may rest.

So the others got the same: one great shape, two colors and an accent, lamps for eyes, one material, detail in one place.

## What there is

- **Bellguard:** cast in bronze now, with the same panes and colors as before. One smooth light lies on his bell, two rings
  run round above the rim, rain has left some green, and there is a bell on his buckle.
- **Foxglove witch:** her hat is one great flower, with the bud at its tip. Sly green eyes, freckles, and a lantern that glows.
- **Magpie thief:** a hood of blue feathers, a gold-rimmed mask, a beak and cold eyes. The red scarf is now tail feathers, as red
  means danger.
- **Grandmother:** her bun is wound like a ball of wool, with golden needles in it. Round spectacles, a knitted coat, and a
  thimble as the guard of her blade.
- **Miller:** a sack of flour with a beard like ripe wheat, in which a mouse lives. His shirt was red, so it is linen now.
- **What they throw and grow:** foxgloves, yarn and clouds of flour (`heroes.jpg`). `claude/sparks` painted the trinkets at the
  same time, and theirs are in the game. The ones in this picture are not.
- **Candleback:** a wine-dark shell with rose windows that flicker from the candles behind them, and wax that has run for years.
- **Tollcrab:** three great panes of bronze with small bells engraved around them, a green band of waves, coral claws. Its new
  arms, its thrown bell and its soft back are painted too.
- Faces change: calm, tired, fierce, hurt, dazed. The pupils of these two foes are red only while they attack.
- How to draw one more is in `docs/art/standard.md`.

## Painting takes no time from the game

- **Another thread paints.** The game only cuts the outlines, at most 4 ms in a frame. It builds on the painter for parts
  from `claude/backgrounds`, which is merged here.
- **The painter is about 40% faster,** at 220 to 280 ns for each pixel. A hero takes about 0.1 s in all, the tollcrab 0.5 s.
- **What is needed first is painted first:** this hero and this room, then what is seen, then the foes of this castle, then
  the rest.
- **A run waits for what is seen at its start:** the room, the hero with its knack, the foes, the furniture, the jars and the
  quirks. The page before it stays until then, for six seconds at most. A new quirk or knack is waited for by itself.
- **On this VM,** which has four cores and no graphics card, all is painted about 9 s after the page is loaded. Whoever mashes
  Enter from the first moment waits 3 to 4 s more. **On a real computer I haven't measured it.** It should be far less, as
  most of the time here goes into frames that a card would draw. More threads made no difference here.
- **The graphics card holds about 100 MB less:** 369 MB instead of 478 as a run begins, where `e2e/speed.spec.ts` allows 450.
  Each picture has a bright copy for when it is hit, and that has a quarter of the pixels now.
- **A frame:** about 0.1 ms more script with five candlebacks, a tollcrab and a hero. That is from the first round, and from
  the same VM.

## What is weak

- Until the other sessions are merged, the rest of the cast is flat, and looks plain next to these.
- After those six seconds a run begins even if something isn't painted, and it is then seen in plain colors.
- The title and the tail of the hen are still seen in plain colors for a moment, when they come first.
- The candleback is small: at game size its arches and the hatching are only a texture.
- The mouse in the miller's beard and the bell on the bellguard's buckle are only seen from near.
- The magpie has a beak now, and is a bird more than a thief in a hood.
- The arm of the tollcrab passes in front of its face in some attacks.
- `sheet`, `poses`, `play` and `fight.mp4` are from the first round, with the old bellguard, and before the large rooms.

## What a person should judge

- Whether the bellguard of bronze is better than the one before. The old one is in `07713feb^`.
- Whether the magpie may be a real bird.
- Whether the pool of light under each character helps in a fight, or is too much with six foes.
- Frame times on a real computer, and how long a run waits there if you hurry.
- Whether the miller should have kept more of his old colors.

## What I changed outside of my job

- `glass/part.ts` and `glass/paintPart.ts`: a shape may be `painted`, and then `glass/window.ts` paints it. The rest is as before.
- `heroes/figure.ts` and `foes/figure.ts`: a figure may have a `glow`, a hero a lamp, and a foe's light may be fainter.
- `weapons/weapon.ts`: the witch's lamp goes out when she holds a weapon that she found.
- In merging, the tollcrab kept all poses and moves of its new fight. Only its glass is mine.
- There are no new sounds, and nothing in `src/sim/` is changed.
- `glass/preloader.ts`: pictures are wanted "later", "soon" or "first".
- `view.ts`: `seenFirst` is what a run waits for.
- `heroes/faces.ts`: no hero has white eyes any more, but `claude/folk` still uses them, so they stay.
- `claude/sparks`, `claude/foes` and the others build on this. Nothing that I changed since "Done: look one" changes how a
  shape is `painted`.
- `test/sim/quirks/champions.test.ts` imports all champions first. If it was the first file in a process, Page One was missing
  from the list for all files after it, and `main` failed at GitHub now and then.
