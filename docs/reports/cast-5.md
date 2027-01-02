# The monsters of Where It Is Written

**Six monsters live in the last area now, and only there. Each is known by its outline, moves in its own way, and is beaten in its own way.**

![True size, as outlines and in color, before and now](../shots/cast-5/line-up.jpg)

| monster | size before | size now | what it does | what one does about it |
| --- | --- | --- | --- | --- |
| **Alphabite** (new) | | 44 x 46 | letters that run up in a swarm, and each jumps | hit it first: one blow is enough |
| **Omnibus** | 108 x 104 | 196 x 210 | a heap of books that bites far ahead, and turns slowly | get behind it |
| **Circumspect** | 74 x 122 | 104 x 246 | tall compasses that draw a circle around themselves | keep away, or go right up to its foot |
| **Rubric** | 84 x 62 | 152 x 66 | a long eraser that rubs along the floor | jump it |
| **Slipsmith** | 72 x 84 | 92 x 110 | an oilcan that spits a bouncing ball of ink | hit the ball back |
| **Gavelkind** | 80 x 100 | 170 x 184 | a hammer that hangs in the air, and drops | step aside, and hit it while it is stuck |

The hero is 56 x 126, and a door is 180 high. An omnibus that falls leaves four letters. The hammer hits its friends too.
No monster here has a guard. Each warns for 0.7 to 1.1 seconds. There are no new signs.

![How each one moves](../shots/cast-5/movement.jpg)

**Rooms:** all others are out of the area's list and out of its seven own rooms. Those have as many monsters as before, or more, as
letters come in threes and fours. "The Egg Timer" is no longer in this area: only hammers would have been left in it.

![Two rooms, before on the left and now on the right](../shots/cast-5/rooms.jpg)

**As hard as before, or a little kinder**, by the `player` bot, against `main` of the same hour:

| | reach the lord | beat the lord | health lost on the way |
| --- | --- | --- | --- |
| young player | 94%, now 89% | 89%, now 89% | 0.56, now 0.43 |
| strong player | 94%, now 94% | 94%, now 94% | 0.35, now 0.07 |

The sample is small: 5% is one run. None of the new monsters felled the bot: where it fell, it was a visiting vespergilt.
**As fast to draw:** 6.6 ms for a frame in the middle, before 7.4. The slowest in a hundred: 27.9 ms, before 27.5.

**To know:**
- The champions of the omnibus and the slipsmith keep their tricks and their health. The omnibus is a larger mark, so it falls in about 6 seconds instead of 9.
- The omnibus is still in the lists of areas 1, 2 and 4, which belong to others. Until they take it out, it is large there too. The leaflet is out of this list; area 2 already had it.
- The gust of the bold omnibus, a lesson for a lord, is gone. Nobody oils friends any more. What was for that (`src/sim/foes/oil.ts`, and the flood of the puddlewick) can go once area 1 is done with the puddlewick.
