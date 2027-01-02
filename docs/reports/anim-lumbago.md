# The Lumbago, animated

Before: `docs/shots/anim-lumbago/before.jpg`. Now: `now.jpg`, and in a room `room.jpg`, all in the same folder.
The films are `npm run film lumbago-lit`, `-dark`, `-habits` and `-turns`. What it does now:

1. It is an old reading lamp with a real spine: five loose bones, two jointed arms, a stick and a face that acts.
2. It shuffles two short steps to each tap of its stick, and now and then stops for a rest.
3. Then it rubs its back, nods off and wakes with a start, or looks up whether its own light is still on.
4. It turns round with its whole body: it straightens, swings over, and plants the stick on the other side.
5. Somebody comes: its head shoots up, its eyes go wide. Then it folds up until its face is in its lap.
6. Bone by bone it straightens, with a crack for each, while the dark closes in around its cone of light.
7. It stands at its tallest, arms out, and yawns with joy. Under the shade is the place to be.
8. The last sign, always 15 steps (0.25 s) before the strike: one bone slips out, its light flickers, and it freezes.
9. Its back goes. It crashes down in 4 steps with a smear of green glass, and everybody in the dark is hit.
10. It lies folded up, out of light and breath, for 1.9 s. Then the light stutters back on, and it pulls itself up.

| | before | now |
| --- | --- | --- |
| `told` on the motion sheet, as it comes (and in a taller frame that shows all of it) | 9% (9%) | 22% (33%) |
| `alive`, likewise | 21% (22%) | 35% (37%) |
| height as drawn, standing | 1 | about 1.4 |
| size of its body in the rules | 132 x 238 | 144 x 280 (+9% x +18%), and up to 425 high as it stretches |
| script per picture, four of them in a room, mean of two runs | 5.4 ms | 5.6 ms (+3%) |
| whole picture, without a graphics card | 146 ms | 152 ms (+4%) |
| `player` bot against one, 180 fights: health lost | 0.87 | 0.60 |
| against two, 220 fights: health lost / hits by a lamp | 1.13 / 5 | 1.19 / 6 |

The wind-up takes 116 steps (1.9 s). Health, damage and rest are as they were.
The light is a cone now instead of a circle, so the edge that is drawn is the edge that counts.
No red, no ring and no mark is left. "my back!" stays, but comes only after it has fallen.

- Nobody has played it by hand or heard its sounds yet. I only measured that its warning is as loud as the others'.
- The bot breaks off most wind-ups with a blow, so it says little about how well the strike can be read.
- There is no glass for a champion Lumbago, so there was none to fit.
- Lines changed in shared files, all its own: `antics/index.ts`, `comeApart.ts`, `lucky/pose.ts`, `sound/levels.ts`,
  `scripts/film/scenes.ts`. `figure.ts` is as it was.
- The motion sheet cuts off what is taller than its frame. The two strips were made with `HIGH = 470` and `COLUMNS = 6`.
- Seen outside of this job, and left: most of what the bot loses in these rooms is to toy rams and falling book piles.
