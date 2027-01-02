# Loading: what one sees, and how hard the computer works

A player with a large TV said that the computer struggles at the load screen. Behind the title, the game painted everything it
might ever need, six threads at once. Measured in the cloud, on 4 cores without a graphics card. **Nobody has measured a large TV
or a real graphics card.** `npm run speed start` measures it again (`-- --slow=4` for a slow processor). Runs differ by a tenth or more.

![Threads at work, before and now](../shots/loading/timeline.png)

| Old save, nobody presses anything  | Before   | Now, first visit | Second visit | Before, 4x slower | Now      | Second visit |
| ---------------------------------- | -------- | ---------------- | ------------ | ----------------- | -------- | ------------ |
| Something is seen                  | 0.1 s    | 0.1 s            | 0.1 s        | 0.2 s             | 0.2 s    | 0.1 s        |
| The title is painted               | 2.8 s    | 3.1 s            | 1.3 s        | 5.6 s             | 5.5 s    | 3.3 s        |
| The first room is ready            | 7.3 s    | 7.0 s            | 4.9 s        | 11.3 s            | 10.0 s   | 6.9 s        |
| Threads paint, in the first 45 s   | 135 s    | 59 s             | 55 s         | 119 s             | 56 s     | 31 s         |
| Processor, in the first 30 s       | 75 s     | 51 s             | 32 s         | 79 s              | 68 s     | 52 s         |
| Late frames on the title, added up | 0.7 s    | 0.3 s            | 0.4 s        | 6.4 s             | 2.4 s    | 2.2 s        |
| Slowest frame                      | 128 ms   | 82 ms            | 85 ms        | 296 ms            | 315 ms   | 238 ms       |
| Memory; graphics card, in MB       | 590; 276 | 431; 263         | 543; 265     | 534; 276          | 425; 259 | 489; 259     |

A new player's numbers are alike. The slowest frame is the one in which the title appears. What is left is painted by about one
thread, for a minute or so: on the fast processor it is calm later than before (40 s), but hardly busy.

**Work less, and later:**

- What comes next is painted first: the title, the way to a run, the first room. All else waits, one thing at a time. Only the foes of this castle are painted.
- Nobody comes to a plain page: the last one stays until the next is painted, for 2.5 s at most, and only then it comes plain. `upcoming.test.ts` holds that.
- Painted pages are kept for the next visit, about 110 MB at most, for one version only. If there is no room or it fails, they are painted as before. The desktop build doesn't keep them.

**The load screen** is the title before its light: 35 kB inside the page. Four small windows light up as the page, the game, the
graphics card and the letters are there, and only the next one glimmers. The three titles on trial have their own. Before, then now, 4x slower:

![Before](../shots/loading/before.jpg) ![Now](../shots/loading/now.jpg)

**Where it loads again.** Into the first room, the longest frame went from 394 to 233 ms. Who hurries there with an old save waits
as long as before, about 6 s. Between areas nothing was black or still before, and it takes the same 3.4 s.

**Nothing waits for ever:** not for the letters (2 s), the glass of the name (6 s), a page (2.5 s) or kept pages (1 s). If the game itself can't be loaded, the screen says so.

**When a title is picked or changes:** run `npm run dawn`, which makes the pictures in `assets/loading/` anew, and take the others out of `index.html`.
