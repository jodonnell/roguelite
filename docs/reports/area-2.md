# The Quiet Floor, a library at midnight

Area 2 now has one place in all its rooms: cases of books that go up out of sight, tall posts, aisles with a ladder that one looks
down into moonlight, a tall window with the moon in it, and small green lamps. Midnight blue leads. Against it stand only lamp green
and the gold on the spines. What is drawn has changed, and no rule, room or box.
Before is above, now is below, each room in a fight and once it is won:
![1](../shots/area-2/rooms-1.jpg) ![2](../shots/area-2/rooms-2.jpg) ![3](../shots/area-2/rooms-3.jpg)
Where a room seems to have three moons, the sheet was put together from three screens. In the game there is one.

**Three ways were tried** on the same two rooms: ![Three ways](../shots/area-2/ways.jpg)
Above are cases all over, in the middle aisles full of moonlight, and below dark cases with lamps. I took the third: it is the calmest
behind a fight, and no other area is dark with small green lights. From the second I took an aisle in every third bay, as it is what
makes the area tall and deep. **Next to the other areas as they were,** small and out of focus: ![Areas](../shots/area-2/areas.jpg)

**How it is made**

- Every wall comes from `src/draw/glass/places/quietFloor.ts`. What a room has of its own, such as the aunt or the armchair, stands
  before that, and takes the blue, green or gold nearest to its own color. Large walls and windows that rooms had of their own are gone.
- In a fight the shelves are almost one dark blue, and get their shape as the room is won. The hall of the organ is blue as well.

## Measured, before and now

| What                                                       | Before         | Now           |
| ---------------------------------------------------------- | -------------- | ------------- |
| Looks like a floor and is none (`npm run solid`, 17 rooms) | 522            | 328           |
| Floors and ledges that are hard to see                     | 296            | 226           |
| Walls as bright as the air beside them                     | 91             | 144           |
| Bright under a ledge                                       | 0              | 23            |
| Monsters that get lost, and as they wind up (`clear`)      | 13%, 8%        | 13%, 9%       |
| Pieces of glass in 16 rooms, and the time to cut them      | 29,644, 2.0 s  | 27,149, 1.3 s |
| A frame of a fight, drawn without a graphics card          | 103 and 109 ms | 96 and 115 ms |

Two got worse: some walls, mostly in the low gallery, the ball room and the hoard, and one ledge in the ink room. The 9% is one look more
of 228 (20, not 19), and a frame was timed once in each of two fights. No bots were run, as nothing in `src/sim/` differs from `main`.

## For a person to judge

- Whether a fight is too dark now. It is about as bright as before, but there are fewer colors in it.
- `main` had a broken script for sheets of rooms, mended here. Area 3 is joined here.
  Areas 1, 4 and 5 change the same places in `room.ts` or `stone.ts`, and will clash.
