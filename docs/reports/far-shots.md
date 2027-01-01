# Nobody is hit from out of the picture

**The rule:** a foe winds up only once it has been in sight for half a second. If it loses sight of the hero while it winds up, it gives up. The same holds when the hero walks into a room. Lords and the hunter are as before. No number of health, harm or prices has changed.

**Why it happened:** the rules were right about what is in sight, but the camera needs about half a second to get there.

**The arrows:** what falls or flies at the hero from beyond the edge has an arrow where it will come in: shots, foes that leap, and now also falling ink, lamps, irons and cheeses. There is none if a wall stops it or it burns out first. The arrows no longer lie on the health bar or the map.

Only bots have played this. `npm run far` measures it with the camera of the game, without lords. Bots that fight well were never hit unseen, before or now. So `npm run far haste` has somebody run through all rooms in haste, looking at nothing: 666 visits, 3 hours of play.

| In those 3 hours                                           | Before | Now  |
| ---------------------------------------------------------- | ------ | ---- |
| Hits                                                       | 2239   | 2099 |
| Out of the picture, or in it for under a third of a second | 6      | 4    |
| ... of these, with no arrow                                | 4      | 0    |
| In the picture for under a second                          | 44     | 19   |
| ... of these, with no arrow                                | 39     | 7    |
| Wind-ups begun out of the picture                          | 95     | 5    |
| Strikes begun out of the picture                           | 41     | 2    |

- Under a second, by part: 9, 12, 12, 8, 3 before, and 3, 7, 2, 4, 3 now.
- By kind, before: candleback 14, ink of the sloshpot 6, omnibus 4, hatboa 4, biter 3. Now: ink 5, all with an arrow, and 2 or fewer of any other.
- **Left:** 7 late hits with no arrow: 3 by wax of a candleback, 2 by a candleback, 1 by an overdue, 1 by a pile of books.

Left is before, right is now. A pot throws from beyond the edge, and now it doesn't. The arrow is off the health bar. Falling ink has an arrow.

![](../shots/far-shots/1-throws.jpg)
![](../shots/far-shots/2-corner.jpg)
![](../shots/far-shots/3-falls.jpg)

**Shots that are hard to tell** (`npm run why`, 30 hits by shots in 20 fights, 15 steps before the hit). None was lost in the room. The worst have the dimmest core, from 0 to 100: seed 55, burning wax 59, ball 63, ink 70; all others have 80 or more. Seed and wax have a larger white heart now. That helped the seed (56 to 65 in the same fight). The wax looks whiter, but measures the same (58 and 59). A wide white pool measured 70, but looked like a sausage and not like fire, so I left it out. Ball and ink are as they were.

![](../shots/far-shots/4-cores.jpg)

**Worth a look:** `npm run why` with several fights in a row once showed a candleback's flame plain orange, without its paint; the same fight alone showed it right. It does so without my changes too. I don't know why.
