# The Tapewyrm, animated

Before and now, from the same script: `docs/shots/anim-tapewyrm/before.jpg` and `now.jpg`.

## What it does now

1. It walks as an inchworm does: it draws both ends together, and its feet stay where they are.
2. While it waits it measures the air with its tape, looks round, or rattles its tail. It turns round with its whole body.
3. It notices the hero: its head flies up, its eyes go wide, its thimble hops and its pins stand up.
4. **Its tape:** its hind feet come up to its front feet, and its back is a high hoop. A lump of tape goes through it, twice.
5. The last sign, always 12 steps before the blow: its head goes far back and its mouth gapes. The hoop comes down, and that is the tape.
6. **The pull,** once the tape has caught on a wall: a jolt, it digs its feet in, and then its tail end goes up into the air.
7. The same last sign, again 12 steps before: wide eyes and an open mouth. Then it flies along its own tape, feet paddling.
8. It runs into the wall, its tail end comes after, and it lies there dizzy, panting, with a rag of tape out of its mouth.
9. If a player cuts the tape, the rest flies back into its mouth, and it falls into a heap of loops, its pins all crooked.
10. Lord Fathom's crowned one does all of this too, and his shears ride on its back.

## In numbers

| | before | now |
| --- | --- | --- |
| alive / told, from the motion sheet | 2% / 8% | 12% / 24% |
| size that is hit | 226 by 72 | 300 by 96 |
| wind-up of the tape / of the pull | 48 / 44 steps | 74 / 60 steps |
| the `player` bot, 180 fights: won, hits taken, health lost | 100%, 0.14, 2.9 | 100%, 0.05, 1.0 |
| the same against a crowned one, 90 fights | 92%, 1.34, 28.5 | 97%, 1.21, 25.1 |

- **The frame is over the limit.** With five in view it takes 6 to 9% longer, and 5% was allowed (measured side by side, drawn without a
  graphics card). That is its size: the old one, only made as large, takes 10% longer. With a graphics card it is not measured.
- The plain one is clearly kinder than before: its warnings are longer. If that is too kind, shorten `AIMS` in `src/sim/foes/tapewyrm.ts`.
- I measured its sounds, but have not heard them: both warnings are now as loud as the others, by two numbers in `levels.ts`.

## Lines outside its own files

- `figure.ts`: new `isInner` for a part that needs no edge of light. That won back some of the frame time. Nothing else uses it.
- `doubleBed.ts`: the Tapewyrm and the Lonesole have changed places, as the larger one stood in the door.
- `ropes.ts`: its red line of chalk is gone, as its body tells the blow. `comeApart.ts`: the new names of its pins.

`claude/anim-in` has gone on since I began, and clashes in two places. In `doubleBed.ts` take its new picture and swap `j` and `y` in it;
in `test/sound/windups.ts` keep its lines, and `"tapewyrm reel": PULLS.ends`.
