# How foes fall

No rule, time or damage has changed. Each foe breaks as what it is made of, and as hard as the last blow was.

![Bell, wax, paper, cloth, metal, wax](../shots/shatter/ways.jpg)

The same in motion: [falls.mp4](../shots/shatter/falls.mp4). Ten at once: [ten-at-once.jpg](../shots/shatter/ten-at-once.jpg).

## What there is

- **Bell** (dingle, Tollcrab): a crack runs through it, it stands a moment, falls open, and the halves rock on the floor.
- **Wax** (candleback, puddlewick): it sinks where it stands, and a puddle spreads. **Ink** (sloshpot): the pot breaks over a puddle.
- **Paper** (biter, leaflet, omnibus): torn in two, and its pages flutter down.
- **Metal** (pewter, moonbob, slipsmith, Treble): it doesn't break. Rings come off and roll away.
- **Cloth**: it falls in on itself, and feathers fly. **Wood** splits along the grain. **Stone** and **crust** crumble. **Ghosts** go up.
- The pieces are cut from the painted foe itself. A hard blow makes more of them, throws them further, and has rays of light.
- They lie there for a moment, and a light goes over them once, with a few stars. Walls throw them back.
- Each way has a sound: first it gives way, then the pieces land. Foes that had a last word of their own still say it.

## How to see it

- In the game, with any seed: fell a dingle, a puddlewick or an omnibus, once with a quick blow and once with a hard one.
- `npm run film breaks-dingle`, `breaks-hard-dingle` (or any other foe), and `breaks-ten`.

## What is weak

- I measured the sounds, and none is louder than the others, but nobody has listened to them.
- The first time that ten fall at once takes one slow frame: 77 ms here without a graphics card, where it was 52 ms.
- The number of the damage hides the crack in the bell for a moment.
- Parts that sail, such as caps and ears, still hang in the air rather long.
- A blow from above throws the pieces to the side, as the rules only tell left or right.

## What AGENTS.md should say

- Under "A foe": say what it is made of in `src/sim/foes/madeOf.ts`. Without that, it breaks as plain glass does.
- Under "Adding to the game": a way to break is a file and a line in `src/draw/foes/breaks/`, and its sound is in
  `src/sound/breaks.ts`.
