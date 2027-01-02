# Fortywink, as the star of a film

Strips: [before](../shots/anim-fortywink/before.jpg) and [now](../shots/anim-fortywink/now.jpg). To film it:
`npm run film fortywink-wakes`.

**What it does now**

1. Asleep, it breathes, blows a bubble at its nose, smacks its lips, nestles down, and runs in its dream.
2. It half wakes: one eye opens and looks about, while the other sleeps on.
3. It notices you with a start: tall and thin, eyes round, cap straight up.
4. It yawns, and the yawn blows its flat case up into a ball, arms and legs spread.
5. It shuts its mouth and holds its breath on one foot, cheeks full, straining. From here on it no longer turns to you.
6. The last sign is always 12 steps before the blow: it flings its arms back, its cap flops over its eyes, and it gulps.
7. It lets go and comes head over heels in arcs, with a smear of its own linen and blue glass.
8. It lands flat at each hop, and stays down for a moment.
9. At the end it lies flat and dizzy, tongue out, wheezing, and a few of its feathers float down.
10. It sits up, looks sourly about, and nods off again.

**Numbers**

- 96 by 84, was 54 by 50, and the body that can be hit grows as it swells. Three in a heap, not four. Health, damage and
  gold of each are the same, so a heap has a quarter less of all.
- The wind-up takes 76 steps (1.3 s), was 48 (0.8 s). With two swelling at once, the farther one shuffles back.
- The `player` bot, 360 fights alone against one heap: loses 0.7 health a fight (was 1.7), is hit 0.04 times (was 0.13),
  and takes 1.6 s (was 2.3). **Clearly kinder, not just a little.** A fourth one in the heap would be the first thing to try.
- Motion sheet: alive 36% (was 15%), told 62% (was 31%): doubled.
- **Frame time is over the limit of 5%.** Script alone, one heap in a nearly empty room: about 1.23 ms a frame, was 1.08
  (+14%; +10% in other runs). That is under 1% of a frame at 60 Hz. Painting was not measured on a real graphics card.
- Looked at in about 9 close strips, 3 films and as small as on a far TV, in gray: the yawn, the one foot and the roll read.
- Nobody has heard the sound or played it by hand. The browser tests were not run.

**Also changed, a line or so each**

- `foe.ts` (one optional field, `tumble`), `comeApart.ts` (what flies off it), `levels.ts` (its loudness), `film/scenes.ts`.
- It has no champion glass, so none had to fit.

**Seen outside of this job, and left**

- `npm run sheets motion` cuts off the last two columns.
