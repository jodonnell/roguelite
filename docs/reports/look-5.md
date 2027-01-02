# The six of Where It Is Written, beside each other

Each was filmed as a player meets it: in the room Red Pen, fought by the `player` bot, and alone as it takes blows and
falls. Before and now are the same fights: `npm run film look-five-` and `npm run film feel-`. My own marks, before → now:

| | outline | life | start | wind-up | blow | worn out | hit | end | painting |
|---|---|---|---|---|---|---|---|---|---|
| Alphabite | 6→8 | 7→8 | 7→8 | 8 | 6→8 | 8 | 4→8 | 7 | 7→8 |
| Rubric | 7→8 | 8 | 8 | 9 | 5→8 | 7→8 | 4→8 | 5→9 | 8 |
| Gavelkind | 9 | 8 | 7→8 | 9 | 7→8 | 9 | 3→8 | 6→8 | 9 |
| Circumspect | 9 | 7→8 | 8 | 8 | 8 | 8 | 3→8 | 6→8 | 9 |
| Slipsmith | 8 | 8 | 8 | 9 | 8 | 8 | 5→8 | 6→8 | 8 |
| Omnibus | 9 | 8 | 8 | 9 | 9 | 8 | 3→9 | 8 | 9 |

## What was missing, and what it does now
All six took a blow with the same small squash and a bored face. Each now takes it as what it is made of.

- **Alphabite:** it couldn't be read when small. Now: a larger eye and teeth, brighter ink, a leap in three shapes, and an
  eye that leads. When it notices you it ducks and its eye swells; the dot of an i leaves its neck.
- **Rubric:** it stood like a brick and slid like a plank. Now: a brow that stands out over its edge, a strike that rubs to
  and fro, a sag once it is worn out, and it is knocked out of its boots in one piece, with its face on.
- **Gavelkind:** nothing impressed it. Now its face is knocked round its barrel, and from the third blow on it is outraged.
- **Circumspect:** its eyeglass never came off. Now it flies out on its chain and swings back; idle, it measures an angle.
- **Slipsmith:** its pipe did nothing when hit, and its end was rubble. Now a blow runs up the pipe, which bursts at the end
  joint by joint, with the goggles last.
- **Omnibus:** a pile of books that stayed tidy. Now they are knocked apart one by one, and clap together again.
- Before is left, now is right: [hits](../shots/look-5/hit.jpg), [ends](../shots/look-5/end.jpg).
  [Standing](../shots/look-5/standing.jpg): the Alphabites before, below them now; the Rubric before (two), now (two).

## Numbers
- A painted frame without a graphics card (40 to 55 ms, 150 frames each, against `main`): from 3.3% quicker to 0.6% slower,
  which is noise. The figure alone takes 1 to 6 µs more in each step, measured halfway through the work.
- Nothing in `src/sim/` is changed: health, harm, reach and wind-ups are as they were. `reach.test.ts` passes for all six.

## To know
- Shared files: `figure.ts` has two new words for a part, `falls` (its look as it falls) and `clings` (it stays on its body);
  `comeApart.ts` has a new entry for the Slipsmith; `film/scenes.ts` has two lines. `hurt.ts` is new, and any foe can use it.
- Still a 7: the end of the Alphabite. It is so small that its pieces are crumbs, and the ink hides most of them.
- In a real fight the hero's own slash covers much of the first 5 steps of a hit, so the faces after it do most of the work.
