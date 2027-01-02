# The Skylurk, animated

It is a round attic window that hangs from two cords: shut, it is a sleepy face, and open, a moon eye between two moth wings.
No part of it turns red any more, and there are no marks over it. Its own shutters, eye and light say all.

![before](../shots/anim-skylurk/before.jpg)
![now](../shots/anim-skylurk/now.jpg)

1. **Notices:** the round holes in its shutters, which are its eyes when it is shut, go wide.
2. **Gathers:** it squeezes itself narrow and holds its face shut tight. No light gets out yet.
3. **Flings open:** the shutters fly out as violet wings with gold eyespots, and the light falls to the floor and lifts who stands in it.
4. **Holds its breath:** lids close in from above and below, the pupil becomes a slit, the wings go up. Always 0.3 s before the bite.
5. **Lets go:** the wings clap shut with a smear of their own glass, and the light is cut off from above.
6. **Lands worn out:** it swings on its cords, one shutter off its hinge, the eye tired behind it. Then it heaves the shutter back.
7. **Poked** in the eye while it is open, it rests longer, as before. Hit while it rests, it flinches and goes on resting.
8. **Goes** along the ceiling hand over hand: one cord lets go, reaches and takes hold, and the body swings after it.
9. **Between:** it peeps out left and right, sniffs with its latch, and stretches.
10. **Sounds** go with it: a knock, a creak, the clap open, rising air, two clicks as the last sign, the clap shut, and creaks as it swings.

| | before | now |
| --- | --- | --- |
| size (what can be hit) | 190 x 174 | 232 x 236, and the open wings too |
| wind-up | 1.9 s | 2.1 s |
| outline changed by the wind-up ("told") | 14% | 34% |
| outline changed while it only hangs there ("alive") | 23% | 23% |
| `player` bot alone with it, 360 fights: won | all | all |
| health lost in a fight, time of a fight (mean) | 0.66, 4.8 s | 0.49, 4.3 s (before the last touches) |
| a frame with two of them, no graphics card | 125 ms | 136 ms (+9%) |
| a frame with five of them, no graphics card | 154 to 158 ms | 176 to 197 ms (+14 to 25%) |

Its bite, health and rests are as they were. It is a little kinder: larger to hit, and warning for longer.

Weak, and to know:
- **A frame is more than 5% slower,** as measured here without a graphics card. Nearly all of that is its size: the old one, drawn
  as large, took 172 ms with five, against 176 for the new one. Rooms have one each. I couldn't measure with a graphics card.
- It hangs lower on shorter cords in low rooms, and the **Hung Hat** holds its Hatboa a bit inside the window, so that both still fit.
- `npm run sheets motion` cuts off the tips of its open wings, as its pictures are too narrow. I left that file alone.

`npm run film skylurk-five` (or comes, lifts, misses, poked) shows it.
