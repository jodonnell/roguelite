# Leaflet, as the star of a film

Strips: [before](../shots/anim-leaflet/before.jpg) and [now](../shots/anim-leaflet/now.jpg). To film it: `npm run film leaflet`.

**What it does now**

1. It hops with a stroke of its wings. Standing, it glances at the one beside it, preens a wing, and its corner curls up.
2. It notices a player with a start, on the tips of its toes, its beak open.
3. It unfolds to a whole page, twice as large as the bird, and leans away.
4. It claps shut and is a paper dart, standing on two feet, with a scowl.
5. It rears up, further and further, and light runs to its point.
6. The last sign is always 10 steps before the leap: it is drawn far back like a bowstring, with two ticks.
7. It is off, with a smear of its own page behind it for five steps, and points where it flies.
8. Its point goes into the floor and is pleated. It hangs there, dazed, kicks and tugs, and pops out all creased.
9. A heap acts as one: while one aims, the others lie flat, the nearest first, and look up. So the one that stands out comes.
10. If two aim, the second holds back until the first is down. It burns as before, its flames behind its head.

**Numbers**

- A third larger: its body is 48 by 48, was 36 by 36. While unfolded, aiming or stuck it can be hit where it is drawn,
  and does no harm there. Health, damage, the leap and the size of a heap are the same.
- Wind-up 62 steps (1.0 s), was 44. Rest 58 steps, was 32.
- The `player` bot, 108 times in the four rooms of parts 1 and 2 that have it: loses 23.5 health (was 23.9, give or take
  2.8) and clears 89% (was 89%). As hard as before.
- Motion sheet: alive 77% (was 58%), told 55% (was 27%).
- Frame time with eight in a room, painted without a graphics card: 69.4 ms, was 68.5 (+1%). Script alone: 4.6 ms, was
  4.4 (+4%). One run of 300 frames each after the last savings. Not measured on a real card.
- Its warning is as loud as the others: -40.0 dB(A).
- Looked at in over a dozen rounds of strips, as a black outline, in films of its room, and as small as on a far TV.

**Also changed, a line or so each**

- `champions/leaflet.ts`: the crown and the number sit on the new body, and its trick has poses of its own.
- `comeApart.ts` (its two side flames are one piece now), `sound/levels.ts` (how loud), `film/scenes.ts` (its clips).

**Seen outside of this job, and left:** the full check has one failure on this VM, all else passes. `unhurt1.test`, mendingRoom
with Foxglove, may take 60 s of a processor and took 62 to 64 in three runs. Untouched `main` fails it here too, with 68 s.
That room has no Leaflet. Run alone, it passes.
