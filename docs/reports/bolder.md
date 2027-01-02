# Regular enemies, a little bolder: the goal is not reached

**In short:** fights in areas 2 to 5 are fuller, and hits there do all their harm. But with this player's levels, the `player` bot still takes about 0.3 hits in a hall, not 2 to 3, and the middle hall costs none. **Nothing that I was allowed to turn gets there.**
**Why:** in area 1 a large enemy falls about 0.6 seconds after the first blow, and its wind-up alone takes about 1.1. So only 12 to 31% of the large ones strike, not half.

| `player` bot with exactly those levels, full halls | Area 1 | Area 2 | Area 3 | Area 4 | Area 5 |
| --- | --- | --- | --- | --- | --- |
| Hits by regular enemies in a hall: first → now | 0.22 → 0.13 | 0.29 → 0.17 | 0.13 → 0.25 | 0.44 → 0.26 | 0.37 → 0.33 |
| The same with all I could turn at its utmost, and up to half again as many enemies | 0.30 | 0.54 | 0.33 | 0.26 | 0.63 |
| The same if enemies had 1.5 / 2 times the health (not built) | 0.30 / 0.52 | 0.46 / 0.38 | 0.38 / 0.67 | 0.74 / 0.59 | 0.63 / 0.59 |
| Lives lost in a hall, by all harm: first → now | 0.02 → 0.02 | 0.03 → 0.04 | 0.02 → 0.04 | 0.09 → 0.07 | 0.09 → 0.10 |
| Large ones that strike: first → now | 20 → 14% | 15 → 12% | 17 → 19% | 37 → 31% | 17 → 22% |
| Part of the time in which somebody attacks: without → with my changes | 36 → 38% | 42 → 52% | 34 → 42% | 37 → 46% | 24 → 32% |

About 25 halls in each, all heroes; 0.15 hits up or down is chance, so the first row shows no clear change. "First" is without `last-one`, "now" with it. The last row is another 30 halls each, both with `last-one`; there, hits in areas 2 to 5 went from 0.30 to 0.39. "Now" in area 1 was measured with a little more harm (0.9) than it has (0.68).

## What is new, for everybody
- **The next group comes while the last two still stand** (from area 2 on), and groups are larger: 3 to 6, not 2 to 4; behind gates 4 to 6, not 3 to 4. Groups in area 1 grow too, but the first runs keep their old limit.
- **More enemies in areas 2 to 5:** 12 to 16 in a full hall, not 10 to 13. In the boldest rooms 8 may attack at once, not 6, and begin sooner after each other. No wind-up is shorter, nobody has more health.
- **A hit does all its harm from area 2 on** (0.7 to 0.9 before). In area 1 it does 0.68, not 0.6: with all of it the young family lost a quarter more.
- **The young family** (0 to 6 levels, area 1) loses 0.066 lives in a hall, 0.060 before: a tenth more. The first boss falls in run 9 in the middle of 12 families, 8 before.

![The same hall of area 2 at the same moments: before above, now below (without `last-one`)](../shots/bolder/before-and-now.jpg)

## For you to decide
1. **How halls get dangerous.** More health is no way: twice as much makes halls a third longer for about 0.3 hits more. I would try that **a large enemy finishes the blow that it had begun when it falls**: one short sentence, and seen in its body. Or halls stay the easy part, and champions and lords the danger.
2. **Health does grow too fast beside damage.** These levels give the Grandmother 2.6 times her health and a third less harm from each hit, so she stands 3.8 times as much; her damage grew 1.55 times. I would halve what the later porridges and vests give and put a part of it into the whetstone, but only after point 1, as enemies would fall even sooner. (I get 115 health from these levels, not 160: the rest may be finds or clothes.)

**Tried and taken out:** enemies that come closer as soon as they see you, and faster first attacks. Neither brought more hits, and they broke what six monsters do by design and two drawings. **Changed test:** the one for champions at the end of a siege looks at 160 castles, not 80, as it hung on the draw (66 of 100 now, 64 before). **To measure:** `npm run halls 1 player strong` and `npm run halls 4 player young`.
