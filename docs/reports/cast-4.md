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
The `player` bot played this area 36 times with each family. "Before" is main as it was when I began to measure. Main of the
last hour is harder, 2 of 36 for a weak family, as it has the new, large Omnibus up here; this branch takes it out.
- **A family that has just got here** reaches the lord 9 → 17 times, and loses 0.62 → 0.51 of its health a minute.
- **A strong one** reaches the lord 26 → 31 times, and loses 0.30 → 0.24 a minute. So it is a little kinder for both.
- **Alone, in seconds, in the middle of 9 fights:** bells 3.2 → 4.9, goat 3.6 → 2.7, lightning rod 5.0 → 2.9, windsock 4.7 → 5.8,
  dandelion 4.3 → 4.4, moon 20 → 9. All were won but one.
- **Drawing:** 104 draws a frame instead of 94, as there are more bells; 201 at most instead of 217 to 245. The time of a frame
  differed more between two runs of the same game than between before and now.
## What to know
- **No other foe lives here now.** A place of bells has four, by the same rule as the pillows of area 3. Area 2 still names the
  bells, until `cast-2` is joined. The moon hangs in four rooms, before in one.
- **A new rule for rooms:** a foe that is too large for its place in a picture is swapped for one that fits.
- **Guards:** only the Tollcrab, a lord, has one. Without use in the game are a guard that gives way after three blows
  (`giveWay.ts`, "guardBroke") and `isWarded`, which nothing sets. I left both: seven tests and several knacks ask for them.
- **The Biter** was on no area's list after the joining, and so at home in all five. I put it on area 2's, as `cast-2` does.
- **The Organ Loft** is won by striking alone 12 times in 108, nearly always by the angler and the doorward. It was so without
  these foes too (13 in 108). Its test allowed just as many, so dice decided: it allows 6 in 36 now, before 4.
- **Gone:** the pair of a goat and a bell. Madam Carillon sends 6 notes at once instead of 7. `npm run film heights-cast` films all.
