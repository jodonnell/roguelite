# The rooms of Where It Is Written

**Five rooms have a new shape, three are mended, and three stay as they were.** Only bots have played this: nobody has felt it yet.

![Four rebuilt rooms, before and now](../shots/rooms-5/rooms.jpg)

![The Proofreader's Study, before and now](../shots/rooms-5/study.jpg)

| room | what one remembers now | ledges | monsters |
| --- | --- | --- | --- |
| **The Day That Was Torn Off** | a page torn in two; the days hang in the tear, and the first leads to the chest | 21, now 9 | 9, now 7 |
| **The Room That Answers Back** | one great S, the same upside down | 13, now 8 | 7, now 6 |
| **The Tower That Counts Blows** | two pen strokes to climb, and a shelf that only the clock's weight lifts one to | 26, now 14 | 9, now 8 |
| **The Sum That Won't Come Out** | a plus in the air, one long line over the pit, the chest at its end | 12, now 9 | 8, now 7 |
| **The Proofreader's Study** | one long line on the page, and a tower of two broad strokes | 13, now 6 | 8, now 7 |
| Dear Sir or Madam, mended | one long typed line, which the letters of the keys hit from below | 8, now 6 | 4 |
| The Swallowed Diary, mended | climb at the left, fall and fight at the right | 22, now 15 | 6, now 5 |
| The Overdue Fleet, mended | two wide yards in place of small ones | 28, now 26 | 11 |

**Left alone:** The Margin is a paragraph already, Quarter Past Never a ring, and The Run-On Sentence one line over three pages. **The same everywhere:** black ink holds, and blue lines let one drop through. The spikes went from 12 cells to 4 under the calendar, and to 8 under the sum.

![Fights, with the nearer camera](../shots/rooms-5/fights.jpg)

**Where the monsters went:** the slipsmith stands at the top of a stroke, with a wall behind it. Hammers hang where there is open air over a floor. The compasses have flat ground and height. The eraser runs on the long line of the sum, and the letters come along lines instead of sitting on small ledges.

**No harder than before**, by the `player` bot with the nearer camera: 8 fights in each room before and now, 16 in the sum, with four heroes. The ship wasn't measured.

| share of a full health bar lost in a fight | calendar | mirror | clock | sum | study | typewriter | diary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| before | 0.13 | 0.02 | 0.06 | 0.15 | 0.08 | 0 | 0.07 |
| now | 0.03 | 0.03 | 0.06 | 0.10 | 0.09 | 0 | 0.07 |

- **The calendar got much easier**, with two monsters fewer and narrower spikes. 8 fights are too few to tell the other differences from chance.
- **The bot leaves a few fights unfinished after 50 seconds:** one of 16 in the sum, before and now, and now one each in the clock tower and the diary, where it stays on one floor with monsters left on another.
- All doors, jars and floors are in reach of the slowest jump, and there is a way out of each place, as the tests of the rooms say. The secrets of these rooms still work as they did.
- The new rooms shuffle the castles of this area. `homeward.test.ts` relied on one lucky castle with two ways home, so it now looks for one. They are no rarer: 24 of 300, before 15.

**Found outside of this job, and left:** `npm run sheets rooms` leaves black holes in large rooms since the camera is nearer. The pictures above were made without that camera. `runInRoom`, which films and sheets start from, puts the hero into the missing screen of an L-shaped room such as the study. It is never seen there. One castle of 60 in the second area has no way home; main has it too.
