# The six foes of the roofs

Each of the six foes of area 4, "Over the Roofs", now has an outline, a size, a way to move and an idea of its own. Above is
before, below is now, at true size beside the hero.
![](../shots/cast-4/lineup-black.jpg)
![](../shots/cast-4/lineup-color.jpg)

| Foe | Width × height, before → now | What it does, and the answer |
| --- | --- | --- |
| Dingle, tiny gold bells, four at a time | 62×72 → 38×42 | They hang over you and drop one by one: don't stand still. |
| Buttress, a huge slow goat of stone | 92×84 → 216×228 | It rears up, comes down and is stuck for 2 seconds: get behind it. |
| Rodomontade, a tall copper lightning rod | 66×190 → 74×270 | It ducks, and lightning hits what is highest: step aside. |
| Sockdolager, a long striped windsock | 148×73 → 272×110 | It breathes in, then blows you off the roof: hit it while it fills. |
| Dandelord, a large white dandelion | 70×92 → 136×188 | Its slow seeds fly back at it with any blow: hit what it throws. |
| Moonbob, a large crescent moon on a rod | 112×112 → 176×176 | Who comes close wakes it, and it swings: keep out of its arc. |

Every wind-up is at least 0.75 seconds. No foe here has a guard any more: each blow that touches counts.
![](../shots/cast-4/moves.jpg)
From left: idle, winding up, striking, worn out, hit. And in play:
![](../shots/cast-4/play.jpg)

## How hard it is

The `player` bot played 36 runs of this area with each family, on today's main and on this branch. One that has just got here
reaches the lord 9 → 23 times, and loses 0.62 → 0.45 of its health a minute. A strong one: 26 → 28 times, and 0.30 → 0.23. It is kinder, for weak families by more than a little. If that is too much, raise the blows of the goat and the moon first.
Alone, each foe was beaten in all 9 fights. In seconds, in the middle: bells 3.2 → 3.6, goat 3.6 → 2.9, lightning rod 5.0 → 2.9,
windsock 4.7 → 5.8, dandelion 4.3 → 4.4, moon 20 → 16.
**Drawing:** 104 draws a frame instead of 94, as there are more bells; 201 at most instead of 217 to 245. The time of a frame
differed more between two runs of the same game than between before and now.

## What to know

- **No other foe lives here now.** Rooms have as many places as before, and a place of bells has four, by the same rule as the pillows of area 3. Other areas still name
  the goat and the bells in `parts.ts`: I left those to their own jobs.
- **A new rule for rooms:** a foe that is too large for its place in a picture is swapped for one that fits. I also changed one
  mark in `splitPantry` (area 1), where the goat stood in a door, and hung a dandelion lower in `spikeWell`.
- **Gone:** the pair of a goat and a bell. Madam Carillon is still a great bell, and sends 6 notes at once instead of 7.
- **Tests about guards** used the goat's shield, and now bring one along. `npm run film heights-cast` films all six.
