# Yolkel, as the star of a film

Strips: [before](../shots/anim-yolkel/before.jpg) and [now](../shots/anim-yolkel/now.jpg), a picture every tenth of a second, of the
same jump. To film it: `npm run film yolkel-hop`, and `yolkel-toddle` for how it walks and waits.

**What it does now**

1. Its shell is broken all around: the upper half is its helmet, and two lamps of eyes look out between. It has hands now.
2. It waits in a row: its helmet slips over its eyes and is pushed up, it taps its foot, or it stands tall with a hand up.
3. It toddles from foot to foot with its helmet a little late, and turns round with a hop.
4. The hero jumps. It starts, and its helmet jumps too. The row does all of this one after the other, like a wave.
5. It sinks back into its shell, away from where it will go, until only a slit is left of it.
6. The shell breaks open, and all of its yolk stands up out of it, half as high again, shouts and begins to shine.
7. It holds that, strains and trembles, and its orange light swells.
8. The last sign is always 11 steps before it jumps: it snaps shut with the sound of a cup, flat as a spring.
9. It shoots off with a streak of yolk behind it, curls up, and comes down with both large feet first.
10. It lands flat, its helmet flies up, it nearly falls on its face, and sits down dazed with its legs in the air.

**Numbers**

- The body that can be hit is 54 by 68, was 42 by 50. What stands out of the shell can be hit too. Health, damage and gold are the same.
- The wind-up takes 62 steps (1.0 s) for the first of a row and 74 for the fourth. It was 44 to 56.
- The `player` bot hardly ever jumps, so nothing hit it in 96 fights (1 hit before; measured at a width of 60). When made to jump every 75 steps it was hit
  6 times in 96 fights, and lost 47 health (before: 9 and 78). Kinder. A fight takes 1.9 s, was 1.7, as the row is longer.
- Motion sheet: alive 13% (was 12%), told 14% (was 20%). **`told` has not doubled:** it only looks at the last step, when it has
  snapped shut. While it stands out of its shell it is 38%. A fight shows the difference better than either number.
- A frame with four of them takes 118 ms, was 114 (+3%), painted without a graphics card. Measured just before
  its light was made a little smaller. Not measured with a real card.
- Mended in about ten rounds of looking at films and motion sheets. Not looked at from afar on a TV, and the browser tests not run.

**Also changed, a line or so each**

- Its red strip on the floor is gone, and `grounds/yolkel.ts` with it. Nothing of it is red any more.
- `swarms.ts`: foes that gather lie nearer than 3 cells to the first, not up to 3. A larger Yolkel stood right at a door of the
  scullery. `comeApart.ts`: its yolk sinks, and its hands spring off. `film/scenes.ts`: its two films.
- It has no champion glass, so none had to fit.
