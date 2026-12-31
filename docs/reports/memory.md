# Memory: less of it, and something to see while the game loads

Measured in the cloud, without a graphics card. A script goes through all five parts of a castle, room by room. Two runs differ by up to a sixth. `docs/reports/swift.md` counted only pictures; here the whole page is counted too. **What takes the most,** in a page of 1.0 to 1.2 GB:

| What                                                | MB before  | Now                                                     |
| --------------------------------------------------- | ---------- | ------------------------------------------------------- |
| Pictures of foes, heroes and things, unpacked       | 230        | about 105: foes of other parts of the castle are packed |
| Threads that paint, 40 to 110 each, up to 7 of them | 150 to 350 | those with nothing to do for 4 seconds end              |
| Pages and foes, packed                              | 101        | 110 to 130                                              |
| The page that is at hand, and the worlds outside    | 70         | the same                                                |
| The browser itself, and the script                  | 300        | the same                                                |

| Before and after, in MB                               | Before         | After        |
| ----------------------------------------------------- | -------------- | ------------ |
| Pictures in memory after five parts, all painted      | 501            | 371 to 383   |
| Most on the graphics card, five parts                 | 361 to 365     | 294 to 306   |
| Whole page after five parts, all painted              | 1,040          | 851 to 948   |
| Whole page, 9 s in one room, as if there were 8 cores | 1,190 to 1,284 | 936 to 1,034 |

| On a slow line (1.6 Mbit, 150 ms)         | Before | After    |
| ----------------------------------------- | ------ | -------- |
| Something is seen after                   | 7.8 s  | 0.6 s    |
| The title can be used after               | 8.4 s  | the same |
| The same, with a processor 4 times slower | 10 s   | the same |

- **While it loads, day breaks in the title's window,** from the sun outwards, and the title appears in the same place. It is in `index.html`, and adds about 1 kB. The game itself starts no sooner: 1.4 MB have to come down the line first.
- **Nothing is plain more often:** 105 frames had something plain before and 99 after, of about 1,050 in 15 rooms with 5.5 s in each. A foe that comes from nowhere (a bell, a duet) may be plain for a frame or two if its kind isn't at home in that castle. I didn't look for one.
- **How to see it:** `docs/shots/memory/`, or load the game with the browser's network set to "Slow 4G". Any seed and hero.
- **Checked:** `npm run check` passes with main merged, and so do the browser tests `limits`, `smoke`, `glass` and `castle`. The other browser tests weren't run. No bot got lost.
- **Tried, and thrown away:** using the same working maps for each picture (no gain), and one file instead of twenty (no sooner).

**What is weak**

- The first 20 seconds still take the most, about 1 GB, as all pages are painted at once and packed only after ten seconds.
- The download is the whole wait on a slow line. A quarter of it is painters that are in there a second time, for their threads. To load those apart would be the next step.
- Not measured on a real computer with a graphics card, and not over many castles in a row.
- The sunrise has the colors and places of `plates/title.ts` written out by hand: who changes that window should change it too.

**For AGENTS.md:** "`index.html` has a plain copy of the title's window, for while the game loads."
