# Pewter, as the star of a film

Strips: [before](../shots/anim-pewter/before.jpg) and [now](../shots/anim-pewter/now.jpg). To film it: `npm run film pewter-falls`.

**What it does now**

1. Alone, it plods about its place on six paws, in three hinged parts that follow each other, its bell-rope tail behind.
2. Now and then it sniffs, wags, sighs or scratches itself.
3. It notices you with a start: eyes wide, ears up, all still.
4. It sits back, away from the blow, and scowls.
5. It puts its head down and heaves its other end up, and its windows light one after the other from head to tail.
6. It stands on end, looks out from under itself, totters and holds its breath.
7. The last sign is always 12 steps before it falls: it leans back, eyes and mouth wide, with a breath and a small bell.
8. It falls over in an arc, with a smear of its own pink glass, and lands on its back with a thud.
9. There it lies dazed, tongue out, paddling and panting, its windows gone out.
10. It rolls over its side onto its paws, and then looks the other way.

**Numbers**

- A third longer, and the hit body with it. The wind-up takes 80 steps (1.3 s), not 56. Health, damage and gold are the same.
- The `player` bot, 48 fights alone against one: hit 0.13 times a fight (was 0.29), loses 1.9 health (was 4.0). Kinder.
- Motion sheet: alive 30% (was 3%), told 34% (was 30%). **`told` has not doubled.** The sheet cuts the tower off and
  counts the light on the floor. In a wider frame without most of that light, both score 98%: the old one stood on end too,
  so there was nothing left to double. What is new is the way there, which this number doesn't see.
- **Frame time is over the limit of 5%.** Five in a room, painted without a graphics card: about 155 ms, was 135 (+14%).
  Most of it is the larger area. Script alone takes about 0.3 ms more a frame for all five. Not measured on a real card.
- Looked at in 8 films and 5 motion sheets, the last also as small as on a far TV.

**Also changed, a line or so each**

- `crookedClimb`: its Pewter stands 14 columns further right, as the ceiling was too low there to stand on end.
- `comeApart.ts` (its three cushions spring off), `lucky/pose.ts` (its size there), `film/scenes.ts` (its clip).
- Its red strip on the floor is gone, and `grounds/pewter.ts` with it. It has no champion glass, so none had to fit.

**Seen outside of this job, and left**

- On the untouched start, two tests failed on this VM: `me.test` "fights a lord that it doesn't know like the player" (over
  its 10 s) and `slopeFights` "wax runs along it". Both
  pass now that the newest `main` is merged in.
