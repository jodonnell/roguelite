# Stairs: where a room is won, you run faster

**The rule:** where a room is won, you run faster. A jump, a dash and a fall are the same in every room, in time and in arc.

Before, the extra speed stopped 4.5 cells before any edge or wall. Now a wall, a step up and a step down of up to 3 cells, which
every hero can jump back up, don't slow the running. Spikes and deeper drops do, just as before. Whoever lands and runs on is at
once as fast as before the jump. Whoever runs off a step falls as from a plain run. All of it is in `haste.ts`.

**Tried and taken out:** the same extra speed in jumps, with the arc they always have. It saved far more time, but a jump felt
different in a won room, and more landings were missed.

**The bot** (`test/sim/rooms/wayBack.ts`) goes from each door to the next and back, the way it would go in a fight: Bellguard,
101 rooms, the same 541 trips each time. Seconds are the mean of the trips through a room.

|                                            | Before | With jumps | Without (now) |
| ------------------------------------------ | ------ | ---------- | ------------- |
| All trips, minutes                         | 33.6   | 28.7       | 33.2          |
| Landings missed                            | 7      | 12         | 6             |
| Missed with keys up to 2 steps off in time | 38     | 97         | 37            |
| `toadstools`, gains the most now           | 5.8    | 4.7        | 5.4           |
| `scullery`                                 | 5.0    | 4.0        | 4.7           |
| `runOn`                                    | 9.4    | 7.5        | 9.1           |
| `tornDays`                                 | 2.7    | 2.1        | 2.6           |
| `cuckooStair`, the slowest                 | 10.1   | 8.2        | 10.0          |
| `longShelves`                              | 5.4    | 4.8        | 5.4           |
| `bookStairs`                               | 4.8    | 4.0        | 4.8           |

**So the wish is hardly met in rooms of steps:** all trips take 1% less time than before, and 15% less with jumps. No trip is
slower. Most of a climb is spent in the air, where nothing may change, and before deep drops, where one slows down.

**Held by tests:** for each hero, a jump and a dash in a won room are step for step those of a fight, also when it turns in the
air. There is no extra speed in a fight, with the hunter, the lucky one or a trap awake. And 420 fights, with
all heroes in all rooms, were the same as before in each of 255,480 steps.

`npm run film way-back` films the three slowest trips. No player has tried it yet.
