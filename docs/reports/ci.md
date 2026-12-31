# Checks, at GitHub and here

**Don't merge `claude/sound` as it is.** 83bc705 added 41 MB of Python packages, and 6295429 deleted them again: a plain
merge puts them into the history of `main` for good. Squash it, or leave that commit out. The new check refuses it.

## What there is

- **At GitHub**, three jobs side by side: the checks, and two halves of the browser tests. Chromium comes without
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
A run takes three machines for about as many seconds in all as it took one before.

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

In round 1 the longest part is the second half of the browser tests: 45 s, most of it the whole run. **The aim of less than
a minute is missed by some 13 seconds.** Of the unit tests, the tester's runs (8 s a file) and `duetBot.test.ts` (6 s) take
longest, 56 s in all on four cores.

## What is weak

- The whole run plays one seed, and one hero. Six other seeds passed here too, at the end.
- It takes 18 s here and is most of its half. It adds more than the few seconds that were asked for, but side by side.
- A frame that takes too long isn't noticed: limits for speed are claude/swift's, whose branch wasn't there yet.
- `clashes try` doesn't run the browser tests.
- `test:changed` finds nothing for `src/draw/hud.ts` or `src/sound/play.ts`, as no unit test has them. Only the browser does.

## For a person to judge

- A foe near a door can throw a hero that has just come in back out. Is that wanted?

## So that branches clash less

Most clashes are in lists that everybody adds a line to, at the same place. I changed none of it: each is a move that clashes
with every branch now. Once most have landed:

1. `src/sim/run.ts` (113 pairs): the order of a step as a list of functions in a file of its own, one to a line.
2. `src/draw/view.ts` (109): the layers of a room as a list, each `{ view, step, draw }`, from back to front.
3. `src/draw/effects.ts` (85): a file for each event, as foes and heroes have.
4. `src/sim/events.ts` (75): the event's type next to the rule that pushes it, and only their union here.

## Changed outside of my job

`src/draw/pages/paintPlate.ts`: cutting a page is a function of its own now. The pictures are the same, byte for byte.
`test/tester/`: the long runs are in three files. `test/sim/rooms/`: the rooms are in four.
No sounds or looks were added, so there is nothing for claude/sound.
Not tried further: a cache for knip (0.5 s), and a whole run with fewer fights (2 s).
