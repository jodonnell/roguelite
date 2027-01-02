# The war horse, the angler and the beekeeper come alive

Only their drawing changed: nothing in `src/sim`, no rule, time or reach, and no old test.
Pictures, each move before and now: `docs/shots/look-heroes-2/` has `warhorse.jpg`, `angler.jpg` and `beekeeper.jpg`.

Marks by my own eye, from 1 to 10, before → now:

| Move                 | War horse | Angler | Beekeeper |
| -------------------- | --------- | ------ | --------- |
| Standing, and habits | 5 → 8     | 6 → 8  | 5 → 8     |
| Running, turning     | 5 → 8     | 5 → 8  | 5 → 8     |
| Jump, top, falling   | 4 → 8     | 4 → 8  | 4 → 8     |
| Landing soft, hard   | 5 → 8     | 5 → 8  | 5 → 8     |
| Dash                 | 6 → 8     | 7 → 8  | 7 → 8     |
| Blows of the row     | 5 → 8     | 7 → 8  | 6 → 7     |
| Up and down          | 4 → 8     | 7 → 8  | 6 → 7     |
| Knack                | 7 → 8     | 7 → 8  | 7 → 8     |
| Hurt                 | 5 → 8     | 4 → 8  | 5 → 8     |
| Falling in the end   | 4 → 8     | 4 → 8  | 4 → 8     |
| After a win          | 5 → 9     | 5 → 8  | 5 → 9     |

## What is new

- **All three** were one frozen pose in the air, when hurt and when they fell. Now they rise, hang and drop, and are thrown in
  an arc. The higher they fell from, the deeper they land. Head, free hand and weapon come late and swing past their place.
- **Faces:** they look at the nearest monster, wince, are startled by a long fall, and beam once the last foe of a room is gone.
- **War horse:** mane and ears swing by themselves, and ears lie back when it runs or is hurt. Its legs are long in a kick. Its
  arm no longer covers its eyes as it strikes up.
- **Angler:** the boat slips over its eyes, and is shoved up again. **Beekeeper:** veil and skirt swing, and she follows a
  bee with her eyes, hums and taps a foot, and sets her hat right.
- **How:** `src/draw/heroes/life.ts` lays this over the poses, and `loose.ts` hangs things on a hero. Each has a file of its
  own, such as `anglerLife.ts`. The other six heroes have none, and are drawn as before. They could get one the same way.
- **While a blow cuts,** body and weapon aren't touched. `test/draw/life.test.ts` checks that for the horse and the angler.
- **Time:** 0.002 to 0.02 ms more for each frame (medians of three rounds each, on a VM without a graphics card). A whole frame
  of a siege has 10 to 15 ms of script there, so that is about 0.2%. Not measured on a real computer.

## What is still weak

- The beekeeper's blows are 7: she only points, and her bees do the rest.
- The angler's beard is small, so little of its swing is seen. The honey still covers half of her face as she tastes it.
- I looked at strips and four scenes of the real game, not at each weapon that can be found. Tests check where those hit.
- `npm run speed -- --help` starts a run of five minutes instead of telling what it can do. I left that.
