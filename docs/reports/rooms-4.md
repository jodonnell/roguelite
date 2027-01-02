# The rooms over the roofs: shapes one remembers
Nine rooms are only in this area. Five are rebuilt, four are mended. All doors are where they were.
Thin ledges went from 75 to 44, groups of foes from 39 to 37. In their place is ground: slopes, hills, rocks and a house.

![Always Noon, the bells, and the weather house](../shots/rooms-4/shafts.jpg)
![The chimneys, the dock and the vane](../shots/rooms-4/roofs.jpg)
![The two towers: before above, now below](../shots/rooms-4/towers.jpg)
In play, with the nearer camera:
![](../shots/rooms-4/play.jpg)
## Room by room
The marks are mine, out of 5: would one remember it?

| Room | Before | What it is now |
| --- | --- | --- |
| `highNoon`, rebuilt | 1: 15 ledges in rows | A hill, then up the beds from side to side to the glass sun. The goat waits at the foot of the hill. |
| `bellRopes`, rebuilt | 2: a ladder of ledges | A fallen roof is the way up to one long floor under the bells. |
| `twoStairs`, rebuilt | 2: the same left and right | The house stands between two rocks: a steep one in the rain, a gentle one in the sun. |
| `chimneyRow`, rebuilt | 2: five stumps and five ledges | Two high roofs and a yard between them. The moon swings over the gap. A pot is the step up to the chest. |
| `twinTowers`, rebuilt | 3: a wide, flat yard | A house with a steep roof stands in the yard, and one runs over it. The goat is between it and the left tower. |
| `dryDock`, mended | 3: one fell off all the time | One broad roof under the ferry instead of three posts. Two ledges that led nowhere are gone. |
| `vaneRoof`, mended | 4 | Gaps of 3 cells instead of 4, and two ledges fewer. |
| `snoringRoof`, mended | 4 | One ledge for nothing is gone. |
| `ridge`, mended | 3 | One way up to the hatch instead of two that were the same. |

## How hard they are
The `player` bot fought 72 times in each, doors shut, all nine heroes, camera at `near=2`; `highNoon` now 36 times.
Shown is the health lost in a fight, as a part of a full bar (it was filled up again, so it may be over 100%).

| | noon | bells | stairs | chimneys | towers | dock | vane | north wind |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | 44% | 49% | 42% | 115% | 92% | 203% | 164% | 90% |
| now | 27% | 55% | 39% | 118% | 96% | 132% | 131% | 91% |

- Two such rows of fights differ by 5 to 10 points by chance. So bells, chimneys and towers are as hard as before.
- Falls in a fight: dock 2.8 → 1.4, vane 2.3 → 1.8, chimneys 0.9 → 1.1.
- The lightning rod left `highNoon`, as the burning glass strikes from above too. The dandelion left `twoStairs`: no air for its seeds.
## What to know
- The burning glass drew its spot on the floor inside a hill. It ends on top of the hill now (`draw/traps/lens.ts`).
- These were measured before the newest `main` came in. A bot fought there; no person has yet.
- Still hard: 1.3 bars of health a fight in the dock and under the vane. Most of it is falling, at 15 health each.
- From the edge of the top floor in `twinTowers` one still can't see the yard below. It costs nothing to fall there.
- `npm run film roof-room -- --near=2` films a fight in each of the eight that have foes.
