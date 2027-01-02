# A nearer picture

**To try it:** `/?debug&near=1`, `2` or `3`. 1 is a little nearer, 2 is what I think is best, 3 is very near. Without it the
game is as before. **The rule:** only what you see can attack you, so foes wait until you are nearer, too.

| Of a picture of 1920 by 1080     | now                | 1        | 2        | 3         |
| -------------------------------- | ------------------ | -------- | -------- | --------- |
| Scale with nobody about          | 1.2, in halls 1.03 | 1.4      | 1.65     | 2.05      |
| In a fight, at the farthest      | 0.84               | 1.25     | 1.4      | 1.75      |
| In the hall of a boss            | 1 to 1.04          | 1 to 1.2 | 1 to 1.5 | 1 to 1.75 |
| A foe attacks from, to each side | 780                | 650      | 570      | 430       |

In each picture: top left now, top right 1, bottom left 2, bottom right 3.

![](../shots/near/1-first-part.jpg) ![](../shots/near/2-last-part.jpg) ![](../shots/near/3-crab.jpg)

**Measured with bots** (`npm run far haste- -- --near=2`, 666 visits to rooms; bosses with `--lords`):

|                                                                  | now       | 2         |
| ---------------------------------------------------------------- | --------- | --------- |
| Height of a common foe on the screen                             | 83        | 119       |
| The picture turns between nearer and farther, in a minute        | 7.7       | 3.6       |
| Wind-ups begun out of the picture                                | 4 of 8751 | 9 of 6045 |
| Hits / seen for under a second                                   | 1987 / 9  | 1631 / 22 |
| Long falls that end on ground seen for under a sixth of a second | 3 %       | 9 %       |
| All of a boss is seen while it attacks                           | 100 %     | 97 %      |
| The `player` bot gets to the first lord, 108 runs                | 30        | 29        |

- **Calm:** it goes back at once if somebody would be lost, and comes nearer only after that was fine for 1.7 seconds, or 2.3
  with a boss. In a boss's hall the floor is always in the picture, as most attacks run along it.
- **Sharp:** foes were painted for twice their size already, and words are drawn finer. Numbers stay as large as they are now.
- **Speed:** a picture is painted over 5.0 to 5.4 times instead of 4.4 to 5.1. Time differed more from run to run than between both.

**To switch it on for all:** in `src/sim/sight.ts`, `USUAL_NEAR: Near = 2`. With that one line, all unit tests and all 23 browser tests pass.

**What is weak:** no person has played it. Please judge whether long falls feel blind, and whether 2 is near enough in great
halls. A boss that jumps high leaves the picture for a moment, and at the other wall it is as small as now. Foes begin about
a third fewer attacks, as fewer are in sight: rooms are calmer, maybe a little easier. At 3, a fifth of long falls end on
ground that was hardly seen: it is there to compare. Foes were counted before I mended the swinging moon, which gave up at 2.
