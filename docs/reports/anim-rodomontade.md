# Rodomontade, as the star of a film

Strips: [before](../shots/anim-rodomontade/before.jpg) and [now](../shots/anim-rodomontade/now.jpg). To film it: `npm run film roofs-rod-acts`.

**What it does now**

1. Alone, it boasts: it talks, one fist on its hip, and shows with the other how high it is. No: higher.
2. It walks as if somebody carried a ladder across the room, and turns from its feet up, its head last.
3. It hears something: eyes wide, mouth open, on its toes, its arms stiff.
4. It shuts like a telescope, one, two, three, and sits on the floor as a flat gown with two eyes.
5. It points at whoever is highest, jabs at them, and a pale ray goes along. Then it leans away, and the ray stands still.
6. The last sign is always 12 steps before the lightning: its lid claps shut over its eyes, and the light is down.
7. The lightning comes down as panes of cream and gold, and the thunder throws it into the air.
8. It peeks out, is stuck halfway, and tugs at its chin three times. Pop. It dusts itself off: it was never afraid.
9. Hit it while it is flat, and it shoots up with its arms in the air, and is the highest itself.
10. Then it is struck: hot glass, and its neck goes soft. It lifts its own head, and drops it again.

**Numbers**

- 390 high and 112 wide (was 270 and 74), and the hit body with it. Health, damage, the lightning and the wind-up (78 steps, 1.3 s) are the same. It rests for 88 steps, not 74.
- The `player` bot, 54 fights each. Alone: hit by it 10 times (was 16), loses 7.4 health a fight (was 9.3), wins all, as before.
  In its rooms: hit by it 7 times (was 14), loses 24.4 health (was 26.5), wins 50 (was 51). A little kinder.
- Motion sheet, in a frame that holds all of it: alive 35% (was 20%), told 52% (was 43%). **`told` has not doubled.**
  The old one folded up too, so 86% would have been needed. What is new is mostly the way there, which this doesn't see.
- **Frame time is over the limit of 5%.** Painted without a graphics card: three in a room +5.6%, five in a room +4.7 to +9%
  over several runs. Nearly all of it is the larger area. Script alone: up to 0.6 ms more a frame for all five. Not measured on a real card.
- Looked at in nine rounds of strips, in its room, as plain shapes and as small as on a far TV. Nobody has played it by hand or heard its sounds.

**Also changed, a line or so each**

- The red column and the arrow over who will be struck are gone. "eek!" and its ring are now a small burst.
- Hit late in its wind-up, it still has 42 steps left. Before, there could be fewer.
- `borrowedHead.ts` takes its wind-up from the rules, `lucky/pose.ts` its size. It has no champion glass, so none had to fit.

**Seen outside of this job, and left**

- `npm run sheets motion` cuts off its last two columns, and the heads of who is taller than 306. The strips here are from a taller frame.
- The red edge around it after it has hurt the hero comes from `figure.ts`, for all foes.
