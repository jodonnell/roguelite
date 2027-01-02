# How the monsters of Below Stairs fight together

I filmed 35 fights in 13 real rooms, all with the `player` bot, and looked at them at full size and 240 points wide, as on a far TV.
I also counted 838 visits to these rooms, before and after. Pictures: [before and now](../shots/crowd-1/before-and-now.jpg)
(left before, right now; other fights in the same rooms) and [the six best now](../shots/crowd-1/best-six.jpg).

**Good already:** who attacks is told by the outline alone, also when small: wings up, ball held high, arms up. Who attacks is drawn in
front. Outlines, light, sizes and colors are of one world, and nobody who waits looks like an attack.

## The ten things found, and what was done
1. Two stood in each other and wound up together. **Mended** in the one rule of turns: who stands in an attacker waits.
2. Walkers went through each other. **Mended:** they turn back. Only one between two others goes on.
3. A Sloshpot held up its ball above the edge of the picture. **Mended:** it throws only where all of it is seen.
4. It threw at a hero through a floor. **Mended:** it needs a clear way.
5. Three Sloshpots shared a corner, and two Crumbailiffs a mat. **Mended:** no third, and no second, comes along.
6. In Half Each a Candleback stood in the Crumbailiff from the start, on every visit. **Mended:** five cells apart.
7. Puddlewicks and Crumbailiffs rose into low ceilings. **Mended:** they come only where they fit. Two rooms were changed.
8. The washing basket was drawn over the feet of whoever fought there. **Mended:** it is behind them.
9. Somebody stood right where the hero comes in, mostly above a door in the floor. **Mended:** none in 300 castles.
10. The wind-ups of Inglecrook and Pewter both groan and ended on the same note. **Mended:** each has its own. The others
    already end differently: two stamps, a squeak, a breath, a clap, a cup. I read this in the code and did not hear it.

In The Floor of Two Minds I took out one Candleback. The first of a second group also stays away now if it would come unseen.

## In numbers (`player` bot, four heroes, 838 visits)

| | rooms of 7c88690fe | as I found it | now |
| --- | --- | --- | --- |
| health lost in a visit | 4.1 ± 0.3 | 3.2 ± 0.3 | 3.0 ± 0.3 |
| rooms won | 98% | 97% | 98% |
| times a wind-up was found hidden in another | 2477 | 2557 | 1511 |
| of all steps, two or more wind up | 1.4% | 1.5% | 1.1% |

So it is easier than the old rooms, by about a quarter. Most of that came with the new monsters, not from this job. No room is clearly harder.

## Left as it is
- A Candleback that runs past a Crumbailiff still hides in it at times: most of what is left in the third row. Yolkels do so in heaps.
- Waves and second groups can still bring several Sloshpots. The map lies over one that is in its corner.
- `spikeWell` is a room of another area: I changed one mark there, as a Puddlewick no longer fits under its ceiling.
- Two tests hung on the draw (Stenotaph's ideas, where the hoard lies): I gave both more room. `unhurt1.test.ts` is slow.
