# Foes that one sees at once

**The idea: in a fight the room is dusk, and each foe a lantern in it.** Foes are painted in more light and color, with a rim of light on
their upper side. Each lights the floor under it, and flashes as it comes in. Walls, furniture, jars, chests, lecterns, friends, gold and
the doors of lords step back until the room is won. Blows light who fights, and only half as much the wall behind. No rule has changed.

![As it was, as on main before this, and new](../shots/foes-clear/round2.jpg)

The same [at the size of a phone](../shots/foes-clear/round2-phone.jpg). To compare in the game: `/?debug&foes=off`, `a`, `b`, `both` (as
on main before this) and `lit`, which is how it is now. The new light in the glass itself is in all of them.

**A harder measure:** `npm run glance` lays out 60 moments of fights, 320 pixels wide and blurred. I marked each foe before I opened the
answers.

- 60 moments, all five parts: 7 of 334 foes not seen (2%). They stood behind a door, a hero or sparks, or under the map.
- 30 of them again with nearly the final version: 4 of 151 not seen (3%).
- I had seen some of these moments before, and I am no player at a TV. What is on main I never counted in this way. An early look at
  the edges alone missed 8%, on other sheets.
- Wrongly taken for foes: 24 and 16 times, mostly what just fell or a foe at the edge of the picture, which isn't counted. One was
  a real mix-up: the magpie's double of ink glowed violet as foes do. It has the cream light of its hero now.

**The measure of round 1**, `npm run clear`, one look in 30 steps. The code of main is measured by itself. Fights differ a little, as
main has changed since.

|                | lost | winding up | out of breath | hero lost | rivals |
| -------------- | ---- | ---------- | ------------- | --------- | ------ |
| as it was      | 28%  | 17%        | 69%           | 38%       | 7.2%   |
| on main before | 14%  | 13%        | 38%           | 24%       | 3.7%   |
| new            | 10%  | 6%         | 26%           | 9%        | 2.7%   |

**It costs no frames:** with 11 foes, 113 draws in every way, and 201, 199 and 190 ms for off, both and lit, without a graphics card.

**Lost of those you named, now:** rubric and battledore 38% (seen only 8 times each), moonbob 44%, sockdolager 16%; overdue is no longer
among the ten worst. Rooms: chimneyRow 20%, tornDays 15%, cellarBend 7%, dryDock 5%; dollsHouse is off the list, bookStairs is worst with 31%.
They got better by the one idea and not by mending each by itself. **Not done:** small foes aren't drawn larger, as all are as large
as `reach.test.ts` allows; eyes don't glow more than before. Foes in a heap still hide each other, and the map hides what is behind it.

**Mended on the way:** the film took pictures before all was painted when the computer was busy, so foes were flat and without their edge.
It waits now. The near side of a trap that lies still, such as a laundry basket, lets a foe in it show through.

**For AGENTS.md:** "After a change to foes, walls or furniture, look at `npm run glance`, and `npm run clear` tells who gets lost", and
"Violet light means a foe and cream the hero and its helpers: use neither for anything else."
