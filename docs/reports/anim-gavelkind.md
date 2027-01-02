# The Gavelkind heaves up its own head, and one sees it coming
![Before](../shots/anim-gavelkind/before.jpg)
![Now](../shots/anim-gavelkind/now.jpg)
To film it: `npm run film gavelkind`. What it does now:

1. **It hangs** as if somebody unseen carried it: its heavy head swings after its handle.
2. Now and then **it calls for order**, shakes its head over somebody, or nods off and starts up.
3. **It turns** with its eyes first, then its face, and its head last.
4. **It notices** (0.15 s): round eyes, brows up, its two gold caps jump out.
5. **It gathers**: its head dips, and then swings up over its own handle. Its outline stands upside down.
6. **It holds its breath** for 0.4 s, swells and strains. From here on it follows nobody: time to step aside.
7. **The last sign**, always 0.2 s before it goes: it leans back, gasps, and its caps come out with a knock.
8. **It whirls over** with a smear of its own gold, and comes straight down, roaring.
9. **It is stuck**: flat for a moment, its handle hums, broken boards hold it, and it sees spirals.
10. It pulls three times, harder each time, and pops out. A blow no longer frees it, so one can hit it more than once.

## In numbers
| What | Before | Now |
| --- | --- | --- |
| Size, with its handle | 170 × 184 | 226 × 246, and a fifth more as it swells |
| Wind-up; time from when it stops following to the blow | 1.0 s; 0.8 s | 1.3 s; 0.8 s |
| `alive`; `told` | 16%; 35% | 65%; 52% |
| `player` bot, one alone: health lost, hits (180 fights) | 11.4, 0.72 | 8.4, 0.54 |
| `player` bot, three at once (324 fights before, 180 now) | 11.7, 0.80 | 10.1, 0.66 |
| A frame with four, without a graphics card; script alone | 87 ms; 3.1 ms | 97 ms; 3.4 ms |

- **`told` has not doubled.** Measured at the last sign instead, it was 47%. The number also counts the light around it, which stays.
- **The frame is over the limit of 5%:** 11% slower without a graphics card. Leaving out glows and smears didn't help, so it seems to be its larger size. Not measured on a real card.
- Health, damage and gold are as before.

## What else changed
- Several no longer hang in one place: one judges, and the others wait beside it.
- Under a low ceiling it sinks first, so that its head has room.
- The red strip on the floor and the word "guilty!" are gone: its body says both. It has no champion, so none had to fit.
- A line or so in `comeApart.ts`, `effects/foes.ts`, `grounds/index.ts`, `levels.ts` and `film/scenes.ts`.

## To know
- Nobody has played or heard this. Its warning measured a little too quiet, so I turned it up, and did not measure it again.
- If another foe has just struck, it waits with its head up before the whirl. Rarely it may still wait for a moment in the middle of it.
