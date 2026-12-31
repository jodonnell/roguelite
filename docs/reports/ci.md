# Checks, at GitHub and here

**Don't merge `claude/sound` as it is.** 83bc705 added 41 MB of Python packages, and 6295429 deleted them again: a plain
merge puts them into the history of `main` for good. Squash it, or leave that commit out. The new check refuses it.

## What there is

- **At GitHub**, four jobs side by side: two halves of the unit tests, the second with lint, types and such
  (`npm run check:code`), and two halves of the browser tests. Chromium comes without
  `--with-deps`, which only added fonts, so it needs no cache.
- `npm run clashes`: which branches clash with `main` and with each other, and in which files. 378 pairs took 1.1 s.
  With one or two names, file by file. `npm run clashes try a b` joins them in a folder of its own and runs lint, types and
  tests there. Five pairs were merged for real, and the same files clashed. Two branches that merged without a clash, but
  didn't work together, were found by `try`.
- `npm run test:slowest`: the slowest files and tests.
- `npm run big-files`, a part of `check`: refuses files over 5 MB that a branch adds, in any of its commits.
- `e2e/wholeRun.spec.ts` plays seed 5 up to the boss, and on to the next heir. It fails on any error in the console, a room
  that isn't seen, a door that doesn't lead out, a foe or boss that can't be beaten.

![Rooms of the whole run, lost and won](../shots/ci/what-the-smoke-test-sees.jpg)

## Before and after

| Step at GitHub | Before | After |
| --- | --- | --- |
| npm ci | 5 to 7 s | the same, in each job |
| `npm run check` | 17 to 32 s | 18 to 31 s, with more in it |
| Chromium | 14 to 38 s | 3 to 5 s |
| Browser tests | 43 to 85 s | 21 and 43 s, side by side, with the whole run in them |
| **All of it** | **84 to 152 s**, and 120 to 207 s with what `main` has now | see the rounds |

Jobs waited 2 to 3 s for a machine, before and after. At most 20 runs were seen going on at once.
A run takes four machines now.

| Here, on four cores | Before | After |
| --- | --- | --- |
| All unit tests, 920 of them | 9.2 s | 7.6 s |
| All unit tests, 1234 of them | 20.8 s | 14.6 s |
| Format | 2.1 s | 0.5 s |
| `npm run check`, 1234 tests | not measured | 20 s |
| `test:changed`, for a foe or the hero | not measured | 5.5 s, at 920 tests |

What was slow: a new process for each file of tests of the rules, a search of the whole room from every place in it, pages
that were painted when only their panes were counted, and long runs in one file.

## Tests that failed by chance

- `test/draw/glass/room.test.ts` was said to run at once, but nothing in it waits, so each test was charged the time of
  five. Four whole suites at once, twice, now pass.
- `test/sim/legacy.test.ts` was mended in `main` before (09f6fcf).
- Mine: with three browser tests at once, two ran out of time at GitHub, so it is two at once on two machines.
- Mine: in the whole run, a blow threw the hero back out by the door, and it went in circles. It is safe at doors now.

## The game, broken on purpose

Each was found by the whole run, in a copy: the room hidden, a door that leads nowhere, an error as a foe falls (drawn), the
same in a sound, a shader that doesn't compile, a boss whose fall ends nothing.

## The rounds

| Round | `main` | Tests | At GitHub | Mended |
| --- | --- | --- | --- | --- |
| start | ea6b263 | 920 | 45 s | the workflow, the tests of rooms and of glass |
| 1 | 8927cb4 | 1332 | 73 s | the long runs of the tester, the pages; the whole run is new |
| 2 | b8615f51 | 2244 | 72 s with 2190 tests, 114 s with these | the long fight, the whole run, slopes; `effects.ts` and `view.ts` are split |

In round 1 the longest part was the second half of the browser tests: 45 s, most of it the whole run.

### Round 2

**The aim of less than a minute is missed.** With 2190 tests a run took 72 s. The next, with 2244, took 114 s: its browser
tests waited 46 s for a machine, as other branches were pushed too, and its unit tests took 58 and 64 s. Rooms are searched
once more there, after their furniture was struck. A job is 17 s on its way before its first test. After that, the longest
are the unit tests, and the whole run with 36 s.

Mended:

- "A long fight" took 21.7 s of its 30 at GitHub, and takes 4 to 6 now: the game is hurried, and nothing is painted that the
  test isn't about.
- "The keys alone lead to all options": nothing is painted either. 14.5 s before, 9.4 s now.
- "A room is painted the same each time" paints it roughly: 0.27 s and not 1.06.
- `test/draw/reach.test.ts`: each fight is a hook of its own, instead of up to nine in one.
- The whole run looks on for half as long, and fights once before the boss: 9.8 s here and not 15.1.
- Moving anything looked for slopes in empty cells: 14% less of a processor for the bots and the rooms.
- The unit tests are on two machines. One took 47 s when there were 1630 of them.

No browser test takes more than half of its time at GitHub now. Of the unit tests, those that come nearest to their 5 s are
the tollcrab that is jumped over and the doors of a castle, with 2.2 and 2.1 s.

Tried, and thrown away, as it gained nothing or next to it: drawing only one frame in five, a window half as large, the
tester's files in one process, the long runs and the rooms in twice as many files, one set of buttons for each try of a bot.

**Gentle outside of GitHub:** on four cores, all unit tests keep 2.2 of them busy, and take 70 s instead of 45. On more cores
it is less than half. The browser tests run one at a time, at a low priority: one browser alone can fill four cores, as it
draws without a graphics card, so half of them can't be promised there. I couldn't try it on the computer that froze.

## What is weak

- The whole run plays one seed, and one hero. Six other seeds passed here too, at the end.
- It takes 10 s here, 36 s at GitHub, and is most of its half. It adds more than the few seconds that
  were asked for, but side by side.
- A frame that takes too long isn't noticed: limits for speed are claude/swift's, whose branch wasn't there yet.
- `clashes try` doesn't run the browser tests.
- `test:changed` finds nothing for `src/draw/hud.ts` or `src/sound/play.ts`, as no unit test has them. Only the browser does.

## For a person to judge

- A third machine for the unit tests would save some 10 to 20 s, if one is free. I left it, as runs already wait for
  machines when several branches are pushed at once: 46 s in the last one.
- A foe near a door can throw a hero that has just come in back out. Is that wanted?

## So that branches clash less

Most clashes are in lists that everybody adds a line to, at the same place.

Done in round 2, by moving code only:

- `src/draw/effects.ts`: what an event looks like is in `src/draw/effects/`, a file for each kind of event (`moves`, `hits`,
  `falls`, `foes`, `loot`, `weapons`, `finds`, `upgrades`, `rooms`). The types refuse an event that no file shows.
  The old and the new one were given the same runs and every kind of event, and made the same calls: 113,593 lines.
- `src/draw/view.ts`: the layers of a room are a list, from back to front. Its order in the picture, and of what is called
  when, was compared once in the same way. What `main` added since was put in by hand.

**A branch that changed either file clashes once more.** Keep the new files, and move its `case` into the file of its kind:
`(event, { ring, glow }, run) => ...` has all that a case had. A new layer is one line in the list.

Left for when the knacks have landed:

1. `src/sim/run.ts`: the order of a step as a list of functions in a file of its own, one to a line.
2. `src/sim/events.ts`: the event's type next to the rule that pushes it, and only their union here.

## Changed outside of my job

`src/draw/pages/paintPlate.ts`: cutting a page is a function of its own now. The pictures are the same, byte for byte.
`test/tester/`: the long runs are in three files. `test/sim/rooms/`: the rooms are in four.
`src/sim/body.ts`, `src/sim/grid.ts`: looking for slopes, see round 2. Everything moves as before.
No sounds or looks were added, so there is nothing for claude/sound.
Not tried further: a cache for knip (0.5 s), and a whole run with fewer fights (2 s).
