# Stairs: quick through every won room

**The rule:** where a room is won, the hero runs and jumps sooner, and each jump has the same arc as ever.

Before, the extra speed stopped 4.5 cells before any edge and wasn't there in the air. Now a wall, a step up and a step down of
up to 3 cells (which every hero can jump back up) don't slow it. Spikes and deeper drops do, just as before. In a jump, the hero
goes along its usual arc up to 1.45 times as fast, so it gets as high and as far. What throws, blows or tows it is as strong as
ever. See `haste.ts`, and `goOn` in `hero.ts`.

**In a fight nothing has changed.** 420 fights with all heroes, in all rooms with their foes and traps, were the same in each of
255,480 steps before and now. Tests hold that there is no haste with a foe, the hunter, the lucky one or a trap awake.

**The bot** (`test/sim/rooms/wayBack.ts`) goes from each door to the next and back, the way it would go in a fight. Bellguard, 101 rooms,
541 trips: 15% less time in all, and up to 25% where it climbs most. Even floors are as quick as they were, such as the long one
of longShelves. Each trip got to its door. In 12 trips or so it came down elsewhere than in a fight (7 before): of those looked
into, furniture had moved or it had grazed a corner.
Warhorse, with an earlier bot that jumps more: 24% less time, and 293 misses for 280, as the bot doesn't know its gallop.

**What it costs:** whoever lets go of a key up to 2 steps too soon or too late misses more landings, 97 for 38 in those 541 trips, as
there is less time in the air. Such trips still take 13% less time, and a fall in a won room does no harm. With a quarter of extra
speed in the air instead of 1.45 times, a trial missed nearly as often and lost a third of the gain. No player has tried it yet.

Seconds through each hall, the mean of its trips:

| Hall | Before | Now | Hall | Before | Now | Hall | Before | Now |
|---|---|---|---|---|---|---|---|---|
| atticBeams | 7.1 | 6.3 | bellRopes | 3.1 | 2.5 | bookStairs | 4.8 | 4.0 |
| cellarBend | 4.6 | 3.6 | chimneyRow | 3.7 | 3.0 | countingRoom | 3.6 | 3.1 |
| crookedClimb | 1.4 | 1.3 | danceFloor | 4.9 | 4.1 | dollsHouse | 3.9 | 3.3 |
| dryDock | 3.6 | 3.0 | eggTimer | 2.4 | 2.0 | fineDesk | 2.3 | 2.0 |
| flueClimb | 3.5 | 2.8 | giantTable | 4.5 | 4.1 | greatSpine | 4.8 | 4.0 |
| hangingLamps | 3.9 | 3.2 | inkDrip | 3.9 | 3.2 | ironingDay | 1.9 | 1.6 |
| longShelves | 5.4 | 4.8 | lowGallery | 5.6 | 5.1 | pageWell | 2.7 | 2.3 |
| paperBridge | 5.8 | 5.3 | pendulumLoft | 3.3 | 2.8 | ribbonShelves | 2.5 | 1.9 |
| spikeWell | 5.5 | 4.6 | splitPantry | 2.6 | 2.2 | sunkenKitchen | 3.5 | 3.2 |
| threeLofts | 2.3 | 1.9 | toadstools | 5.8 | 4.7 | toothyPassage | 3.5 | 3.2 |
| tornDays | 2.7 | 2.1 | twinTowers | 4.2 | 4.0 | twoStairs | 2.9 | 2.6 |
| vaneRoof | 4.0 | 3.1 | wickWalk | 4.1 | 3.8 | writingMachine | 2.0 | 1.8 |

Slowest trips but for a lord's, filmed by `npm run film way-back`: cuckooStair 11.7 to 9.3 s, runOn 9.4 to 7.4, moveAlong 9.4 to 7.3.
