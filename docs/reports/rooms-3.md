# The rooms under the roof, by their shapes

I watched the 13 rooms that only the attic has in films with the nearer camera (`near=2`), and rated each from 1 to 5. Five are
rebuilt, five mended, three left alone.

## Rebuilt: above before, below now

- **The Dumbwaiter, 1 → 4.** A box with five ledges. Now one long roof and one long ramp: one comes into the attic under its slant. ![](../shots/rooms-3/dumbwaiter.jpg)
- **The Pincushion, 2 → 4.** Shelves above spikes, in one screen. Now a valley two screens wide, and no spikes: falling is free. ![](../shots/rooms-3/ribbonShelves.jpg)
- **The Nine-Fifteen to Under the Bed, 2 → 5.** Ten small ledges. Now one bridge of bricks: the train runs under it. ![](../shots/rooms-3/nurseryLine.jpg)
- **The Mending That Never Ends, 2 → 4.** Some twenty small ledges. Now one big heap to go around, and a ramp. ![](../shots/rooms-3/mendingRoom.jpg)
- **The Dormitory of Stones, 3 → 4.** Eight small ledges under a flat roof. Now the roof rises over the hill in the middle, and a wide
  bunk stands at each end. ![](../shots/rooms-3/dormitory.jpg)

## Mended, or left alone

- **The Moth Who Waits, 3 → 4:** half as many steps, each twice as wide. **A Bed for Two, 3 → 4:** four ledges beside the beds, not ten. ![](../shots/rooms-3/mended.jpg)
- **The House in the Attic, 4:** a ledge for nothing is gone. **Heavier Than She Looks, 3 → 4:** one monster on its landing, not
  two, and a candle of another area became pillows. **Uncle's Whale, 5:** one of three battledores is gone.
- **The Top Bunk** (the wheel), **the Good Room** (the rug) and **the mousetrap** are 4 to 5 already, and are as they were.

## How hard they are

The `player` bot in each room, 18 runs before and 18 now (45 where marked *). Nobody got stuck. No room has more
monsters. The whale went from 57 to 38 health lost, and from 33 to 78 % cleared.

| Room        | Health lost | Cleared    |     | Room           | Health lost | Cleared   |
| ----------- | ----------- | ---------- | --- | -------------- | ----------- | --------- |
| Pincushion  | 26 → 18     | 78 → 89 %  |     | doubleBed      | 46 → 38     | 61 → 72 % |
| nurseryLine | 20 → 4      | 89 → 100 % |     | hangingLamps\* | 25 → 28     | 82 → 84 % |
| mendingRoom | 27 → 24     | 83 → 89 %  |     | dollsHouse\*   | 43 → 42     | 56 → 53 % |
| dormitory\* | 23 → 24     | 93 → 87 %  |     | ironingDay     | 24 → 9      | 83 → 94 % |

Differences of a few points are chance. Shared files: a line in `trial.ts` (words hang where the first room has space), and
`wayBack.ts`, which took no landing on a slope for a sure one. Found and left: since the camera came nearer, `npm run sheets
rooms` leaves black patches in large rooms, probably as `MOST_HOLES` in `scripts/sheets/rooms.ts` is too few. I saw none in the films.
Worth knowing: `buildAnew` in `castle.ts` goes on forever if no castle fits. It did while the Pincushion had no wall high enough
for a great door. Now 400 castles of this area take as long as before, and a test holds it.
