# Checks, at GitHub and here

**Don't merge `claude/sound` as it is.** 83bc705 added 41 MB of Python packages, and 6295429 deleted them again: a plain
merge puts them into the history of `main` for good. Squash it, or leave that commit out. The new check refuses it.

## What there is

- **At GitHub**, five jobs side by side: three parts of the unit tests, the last with lint, types and such
  (`npm run check:code`), and two halves of the browser tests. Chromium comes without
  `--with-deps`, which only added fonts, so it needs no cache.
  On `main` and `start`, a sixth job asks first whether this very commit has passed already, and then none of the five runs.
  A push to a working branch gets one quick job instead: see round 8, which also says when all five run there.
- `npm run clashes`: which branches clash with `main` and with each other, and in which files. 378 pairs took 1.1 s.
  With one or two names, file by file. `npm run clashes try a b` joins them in a folder of its own and runs lint, types and
  tests there. Five pairs were merged for real, and the same files clashed. Two branches that merged without a clash, but
  didn't work together, were found by `try`.
- `npm run test:quick`: the same tests here as in the quick job, for all that the branch has changed since `main`.
- `npm run test:slowest`: the slowest files and tests.
- **A limit:** a unit test that takes more than 5 seconds of a processor fails, and says what to do. The slowest plain one
  takes 1.7 there. Time spent waiting doesn't count, so a busy computer makes none fail. The files in `test/setup/longFiles.ts` may
  take 60 for a test. They are begun first, and dealt out evenly. One long file can't be split over machines, so it needs
  several files, as the rooms, the soaks and the castles of the quirks have.
- `npm run big-files`, a part of `check`: refuses files over 5 MB that a branch adds, in any of its commits.
- `e2e/castle.spec.ts` plays seed 5 up to the boss, and looks at each room. `e2e/boss.spec.ts` hurries there by the same doors,
  beats the boss and goes on to the next heir. They fail on any error in the console, a painter that fails, a room that isn't
  seen, a door that doesn't lead out, a foe or boss that can't be beaten, and a page after the run that leads nowhere.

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
| 3 | 7250b414 | 4257 | 60 to 106 s for each job, after 114 to 175 s of waiting | the rooms, the bots, how the files are dealt out |
| 4 | a94f8a30 | 6810 | 142 s; 163, 270 and 346 s when jobs waited for a machine for up to 62, 167 and 210 s; 278 and 285 s before | how the tests are loaded, ways, bots, the browser halves |
| 6 | 6c0914dc | 9005 | 134 to 159 s; 211 s on a slow day | the run through the castle, what the browser tests paint and draw, the search of rooms |
| 7 | 4567aa0a | 11955 | 137 and 173 s, and next to nothing for a commit that has passed; 214 to 377 s before | testing the same commit twice, the thoughts of the bots, castles drawn again and again, bots that hold on to chance |
| 8 | d72f1ca2 | 12827 | `claude/joined`: 146, 209, 226 and 244 s, 188 to 272 s before; a working branch: one job of 131 to 218 s in place of five with some 650 s together | fewer runs for working branches, unit tests that share processes, what is fetched, the formatter |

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

### Round 8

For forty branches that push at once, while some 20 jobs run at the same time.

**A push to a working branch** (`claude/*`, but not `claude/joined`) gets one job in place of five. It looks for files that are too big,
runs lint, types and knip, looks at the layout of the changed files, and runs the tests that import what the branch has changed since `main`
(`scripts/quick.mjs`, here `npm run test:quick`).

- **It leaves out the files of long tests,** which are more than half of all the work: the bots against lords and in castles, unhurt, and two of
  three soaks. The first soak always runs. Files with many tests run if something near them was changed, and those that go through all rooms
  if a room was. A long file that was itself changed runs too.
- **If only docs were changed,** or nothing, it ends after some 15 s.
- **All five jobs run** on `claude/joined`, `main` and `start`, for a last commit "Done: ...", with `[full]` in the message of the last
  commit that is pushed, and if the workflow is started by hand. This is also said in `tests.yml`. Beware: a message that only talks
  about `[full]` counts too.
- **"Done: ..." isn't free any more.** It was never tested, whatever was in it. Now all runs, unless it is empty and the commit before it has passed all.
  Who sees "Done" can so look at the run of that very commit.
- **`claude/joined` finds a machine:** at most ten quick jobs go on at once, and one full run of working branches. The others wait in line.
  A branch gets its place by the number of the run, so now and then one waits though another place is free.

What the quick job can't see: the browser tests, and whatever only a long bot finds. Of the last ten failures at GitHub whose reason I could read, it would
have missed three: two of the browser test that goes on after the page was closed, and a bot over its time.

**What counts as passed.** `scripts/passed.mjs` wants all five jobs by name, each passed. A quick run has none of them, so neither `main` nor
`scripts/deploy.sh` takes it for a full one. There are tests for that: for the quick run, for each of the five left out or skipped, and for an
empty "Done" after a commit that passed, that failed, or that isn't empty. The names are read from the workflow, so a new part can't be forgotten.

**Faster for all:**

| | Before | After |
| --- | --- | --- |
| To fetch the repository, in each job with its history | 9 to 46 s | 2 s |
| The unit tests outside of `test/sim`, without the long ones | 44 s | 15 s |
| The quick tests, here | 101 s | 68 s, and 74 with the first soak |
| To look at the layout of all files, here | 25 s, 3.5 if little was changed | 13 s, 0.4 if little was changed |

- **370 MB of pictures in `docs/`** were fetched by each job, with all their old versions. No test looks at them. `big-files` asks for what it has to
  weigh: in a copy it found a picture of 7 MB, and one of 6 MB that was deleted again.
- **Each of the 131 files outside of `test/sim`** had a process to itself, and loaded the game anew. They share now. I ran them in five
  chance orders, on one to four processes, and all passed. So there is only one kind of unit test in `vite.config.ts`.
- **The formatter** is the same Prettier with its new command line, which uses all cores. Prettier still calls it experimental. Both found the same
  60 files that I spoiled on purpose, and mended them in the same way.

**The slowest tests** are still the bots: two lords 160 s, castles 165, unhurt 120, of some 1000 s of a processor in all. The new lords and guards
added little. Profiles of a fight and of a castle are flat now: nothing takes more than 15% of either. I changed nothing there.
The castle that ran over its 60 s on `claude/joined` this morning was mended on `main` already, as each try has its own time now. Of 58
castles that I tried, 53 were won, and none took more than 23 s.

**Tests that hang on how castles happen to be drawn.** I drew all castles from another seed, twice, with the rules unchanged (`keeper` in
`startRun`). Of 11,850 tests 6 and 7 failed, each because it takes a certain seed, and not because of a fault that I could see. Whoever changes
how castles are drawn will meet them, so don't take them for broken. Mended: `firstCastle`, `hidden/sleeper`, and `replay/tell`, which
had just failed on `claude/secret-mends`. Left for those who know them:

| Test | What it takes for granted |
| --- | --- |
| `hunter/hoard`: stays by whoever it felled | failed in 3 of 4 redraws |
| `siege/second`: waits for a hero who left | the rules let one guest come unseen if there is no place in sight |
| `foes/stenotaph`, `foes/stenotaphIdeas`: only as a warhorse | failed in 1 of 4 |
| `quirks/fallen`, all four | that the first foe in the first room falls at once and leaves something |
| `hunter/nearing`, `lucky/chase`, `secrets/kinds` (the stray key) | not looked into |

**A batch is hardly quicker yet, and that is up to the machines.** They differ by up to two times: the same castle took 64 s on one and 128 s on
another in the same batch, so one part took 100 s and another 199 s. Which one gets a slow machine can't be foreseen. More parts would help a
little, at the price of more machines. I left it at three.

**Whoever joins the branches cancels all other runs then,** also those for a "Done: ...". My own last one was cancelled twice. The batch tests
it all again, so nothing gets through, but a cancelled run says nothing about its branch.

Not checked: how long branches wait once all forty push. When I wrote this, several still had the old workflow, which begins five jobs. They
get the new one only by merging `main`.

### Round 7

581 commits had come since, with 11,917 tests. The last six runs on `main` took 214, 301, 255, 336, 219 and 377 s.

**The same commit isn't tested twice.** In each of the last 25 batches, `main` got the very commit that had passed as `claude/joined`,
was tested again for 4 to 6 minutes before it was deployed, and then a third time as `start`. Now a job named `passed` asks GitHub first
(`scripts/passed.mjs`), on `main` and `start` only, and takes 4 s.

- It goes by the commit, not only by its tree. The same commit has the same tree, and the same history too, in which `big-files` looks
  for what is too large.
- All is tested if in doubt: if a run of this commit ever failed, was stopped, is still going on or had its tests skipped, or if GitHub
  doesn't answer, or not with all of it. `test/scripts/passed.test.ts` has each of these.
- Asked about real commits, it lets 3728c8e4 go on, and has 135423ea and ae559d48 tested, which failed once each, and an empty
  "Done:", whose tests were skipped.
- It works only if `main` is moved to the very commit that was tested. A new merge commit is tested in full.
- **For a person to decide:** `scripts/deploy.sh` runs all checks once more on the computer. I left it alone.

**The unit tests** took 1041 s of a processor, and take 772, with the same tests:

| Files | Before | After | What was slow |
| --- | --- | --- | --- |
| The Stenotaph, now in two files | 76.6 | 62.8 | `structuredClone`, each time a bot thinks ahead. `test/bot/clone.ts` does it in a third to a fifth of the time |
| The Hundredwight | 55.3 | 41.0 | the same |
| Nobody is hurt without being to blame (unhurt) | 128.0 | 99.6 | the same |
| Absurd pairs of finds | 33.9 | 13.5 | a castle was drawn for each. Each is drawn once for a file now, and copied |
| The siege | 24.5 | 8.5 | 8 times `expect` after each step |
| The castles of the quirks | 122.0 | 132.7 | see below |

- The bots do the same as before, to the step. Their ways through all rooms, and through 225 places in all that were compared, are the
  same too, and are found in half of the time: furniture is put back only if somebody came down on it.
- Tests that compare two runs of one seed still have both drawn (`drawRun`).

**Holding on to chance.** Both failures on `main` were chance: a bot took more than its 60 s of a processor, 70.9 s as a foxglove
against the Hundredwight (ae559d48), and 61.0 s as a warhorse in a castle (135423ea). Lists named `BEGINS_AT` said with which
castle or fight each begins, and had to be mended whenever castles were drawn in another way. They are gone.

- Bots win 278 of 288 fights against the two lords, each of the 18 pairs the first. So fights begin with the first, and up to 4 are tried.
- They win 123 of 140 castles. The others aren't lost: the bot gets stuck in a room. With `holeInPocket` that is every other castle. So
  each begins with the first and has 6, where it had 3 that were picked by hand from many more. That costs the 11 s above. The longest
  takes 20 of its 60 s.

**How it is shared out.** `longFiles.ts` has true times again. The Stenotaph's one file took 189 of the 192 s of its job on a slow
machine, so it is two. The browser halves took 91 and 46 s, and take 67 and 77: the first gets a third of the tests, as it has the long
runs (`PWTEST_SHARD_WEIGHTS`, which Playwright doesn't document. Without it the halves are uneven, but nothing is left out).

| At GitHub, in seconds | checks 1 | 2 | 3 | browser 1 | 2 | All |
| --- | --- | --- | --- | --- | --- | --- |
| Before, 3728c8e4 | 208 | 211 | 149 | 131 | 73 | 219 |
| After, the same rules | 122 | 122 | 133 | 104 | 57 | 137 |
| After, with 4567aa0a | 123 | 135 | 139 | 78 | 89 | 173 |

(The machines there differ by up to half, so each is one sample.)

**Here:** `npm run prettier` threw the cache of the formatter away, as it ran without one, and the next `check` took 24 s longer. It
keeps it now: 3.5 s. With half of four cores free, `npm run check` takes about 7 minutes, and by my reckoning took a third longer before, by the time
of a processor. `npm run test:changed` runs 1 to 7 files for a change in the drawing, the sound or the session, but 482 of 516 for a
foe: nearly all tests play with all of the rules. Name the tests then, as in `npx vitest run biter`, and let GitHub run the rest.

**Broken on purpose,** each once in a copy, and each was caught:

| Broken | Caught by |
| --- | --- |
| A quirk leaves hardly any jump | the castles of the quirks |
| The Hundredwight has ten times the health | all nine heroes |
| The Stenotaph has ten times the health | the angler, who was the one tried |
| Chance from outside in how a castle is drawn | the tests of the same seed: runs, champions, secrets |
| A shut gate lets everybody through | 67 tests of the siege |
| Finds stop time for long | 529 of the absurd pairs |
| A find keeps the hero safe for ever | 33 of them, all that it is in |
| A file of tests changes what a run begins with | the next file, unless drawn runs are forgotten, as they are |

Not done, as it saves less than it costs: a fourth machine for the unit tests, and giving castles up sooner when a bot is stuck.

### Round 6

(What `main` calls the fifth round is told under round 4.)

**The run through the castle** took 36 to 90 s at GitHub, on average about a minute, and met its limit of 90 s in three of the last
runs. Nothing was stuck: it was slow from end to end. On two cores, beside the other tests as at GitHub, it took 51 s here:

- Four workers painted all the while: more than half of what the page did. A third of that were menu pages, which the game paints
  ahead, and **most of these this test never opens** (options, wardrobe, keys, daily and so on). The others were mostly the rooms.
- Everything else waited for frames, 243 of them, which took so long because the workers had the cores. Drawing itself was a tenth here, but not at GitHub: see below.

What was done:

- **Each browser test has only those pages painted that it looks at** (`e2e/paintPages.ts`). `limits.spec.ts` still has all of them.
  It waits now until each is painted, and fails on errors: it did neither.
- **Two tests in place of one,** which run side by side, each on its own two cores of the first machine. Both on different machines
  was slower, as the second already has the limits. The pages after the run are waited for in fewer frames.
- At GitHub they took 34 and 38 s. The halves took 42 and 67 s, then 54 and 59 s, and before 44 to 59 and 69 to 108 s.
  On a day when all took half as long again, both took 48 s and their half 93 s. Their limit is 120 s now.
- `main` has a page now on which a winner chooses what the family keeps. The test of the boss does that too.

**When a run goes through several castles** (claude/descent), `castle.spec.ts` stops at the first boss, and need not grow.
`boss.spec.ts` should go on to the last one. `goToBoss` in `e2e/playRun.ts` is the way from where the hero is to the next boss.

**Broken on purpose,** each once in a copy:

| Broken | `castle` | `boss` | Others |
| --- | --- | --- | --- |
| No room is drawn | fails | fails | |
| Only the room of the boss isn't | | fails | |
| An error in the console at the second door | fails | fails | |
| A picture thrown away that is still held | fails | fails | |
| No door leads out | fails | fails | |
| No blow hurts | fails | fails | |
| The boss falls, but the run isn't won | | fails | |
| No ending is shown | | fails | |
| The ending doesn't go on | | fails | |
| The summary doesn't go on | | fails | |
| There is no next heir | fails | fails | |
| The ending can't be painted | | fails | `limits` fails |
| The options can't be painted | | | `limits` fails |
| No piece of any room can be painted | fails | fails | `glass` fails twice |

The old test was tried with two of them, passed with both, and so would have missed:

- **The room of the boss** was looked at only after the fight, when the end lies over it.
- **A painter that fails:** the game stops the worker and shows something plain, with so many colors that all tests were content,
  also "the room turns into glass". `paintPages` has each such worker told of as an error.

**The unit tests** had grown by a quarter, to 8,553, and since then to 8,864:

- **Trap rooms and hidden rooms** took 152 s of a processor, and take 80. The search worked out the ways of each room for each of nine
  heroes, though they only tell it where to look first. Those of one hero do. If it finds nothing by them, it asks those of the hero
  itself. What it finds is still played for real.
- **The Hundredwight:** the foxglove and the magpie lost two fights before they won one. They begin with others: 28 s are 16.
- `longFiles.ts` has true times again, also for the hidden rooms, which weren't in it.
- The castles of the quirks take 11 to 46 s a file, but each is won at the first try, so there was nothing to be saved.

**Failed by chance:** nothing did. The browser tests were run five times, beside all unit tests on the same four cores: 85 of 85.
"The room turns into glass" noticed failing painters only now and then, and waits for them now.

**"The keys lead into the castle"** ran out of its 30 s once, though it paints nothing. It took 14 to 19 s at GitHub, and 27.7 s in one run
even after the time of the game was made to go by faster. What each part takes is printed now, and told why:

- To start the game took 1.3 s, as here. Each page and the fall took 3 to 8 s there, and half a second here. The game itself did next
  to nothing in that time: **a frame took a quarter of a second to be filled in**, as there is no graphics card.
- `paintNothing` leaves the page empty too now (`e2e/drawing.ts`). All code of the game still runs. The tests that use it never looked at
  the picture, nor at errors.
- The castle and the boss begin to draw where they begin to look. The pages before a run are drawn, with an eye on errors, in the limits.

| At GitHub, in seconds | Before | Now | Limit |
| --- | --- | --- | --- |
| The keys lead into the castle | 27.7 | 3.6 | 30 |
| A mouse does too | 13.3 | 4.2 | 30 |
| The three of `controls` | 10, 15, 13 | 3, 2, 2 | 30 |
| A long fight | 13.6 | 2.5 | 30 |
| The castle | 52.7 to 56.0 | 30.0 | 120 |
| The boss | 54.0 to 58.8 | 25.5 | 120 |
| The limits | 35.9 | 21.8 | 240 |
| The music leaves no gaps, which waits on purpose | 13.0 | 13.2 | 30 |
| All of the first machine | 89 to 113 | 55 | |
| All of the second | 66 | 36 | |

"Before" are two runs of the same day, and machines there differ by half. No test needs more than half of its time now. Each waits up to
20 s for one thing, as to start the game took more than the usual 5 on a busy computer.

Broken on purpose, once each: a family that isn't saved, keys that aren't heard, a fall without a summary and options that aren't saved
are all noticed without a picture. Of the table above, the seven that could have been touched by this were broken again, and are noticed
by the same tests, as is an ending that can't be painted.

### Round 4

`main` had 6,629 tests, half as many again. The unit tests took 742 s of a processor here, twice as long as after round 3, and a
run took 278 and 285 s at GitHub. Its processors are about 2.9 times slower than those here.

| Seconds of a processor, here | Before | Now |
| --- | --- | --- |
| **All unit tests** | **742** | **470** |
| The pair of bosses, all nine heroes | 104 | 49 |
| The trap rooms without a hurt | 119 | 53 |
| Every door | 70 | 30 |
| The castles of the quirks | 111 | 62 |
| The soaks | 83 | 52 |
| The tricks of champions | 9 | 3 |

- **Node loads the game itself.** Vite wraps each use of an import, and that cost a quarter of all long tests. It takes two lines in
  `vite.config.ts`, and `test/setup/load.ts` to say where `@/` leads to. No test was changed for it. Vitest still calls this
  experimental: if an update breaks it, take the two lines out, and all runs as before, only slower.
- **`import.meta.glob`** is Vite's own, and the book of sounds uses it. In the tests `test/setup/glob.ts` reads files as text in its
  place, with the very same words. It refuses any other use with an error that says so.
- **The ways through a room**, which rooms, bots and walkers ask for, take half as long. The ledges of furniture were looked for in
  each step, though nothing moves there. Three small changes in `src/sim/` go with it (`grid.ts`, `slopes.ts`,
  `stepFurniture.ts`): fights, soaks and walks were the same step by step, before and after.
- **The pair:** the bot weighs everything every 12 steps and not every 8, and still looks every 4 whether it is safe. It won 36
  fights of 36 without a hit; before, it was hit in 3. Every 16, it is hit in 3 again.
- **The soup well** took two light heroes 10 and 4 s, and takes 1 now, as the search is in more haste.
- **Plain tests** that took 2 to 8 s at GitHub take 1.7 at most. They check the same: the dodger stops once a way is safe to the
  end, the tollcrab is jumped over 4 times and not 50, and what the last wave brings is seen without playing those between.
- **Dealing out:** one file took 154 s of the 164 that its machine was busy. It is two files now, the trap rooms are four, and every
  door is three. `longFiles.ts` has true times, also for files that are long only by many quick tests.
- **The browser halves** took 42 and 138 s, as the two longest tests ran at once on the same machine, and last. The run through the
  castle took 78 s there and may take 90. Each machine begins with one of them now. Files go by the alphabet, so
  `wholeRun` is called `castle` and `speed` is called `limits`.
- **The gates** (`test/tester/gates.test.ts`, new) are a test for each room, as all in one took up to 10 s at GitHub.

The first row above is from before the last merges of `main`. With those, all unit tests took between 504 and 623 s here. The same
game code took both, so this computer is not to be trusted for less than a quarter.

At GitHub the three parts of the unit tests ran for 69, 72 and 75 s, and for 58, 106 and 114 s in the last run. Before, they ran
for 108, 128 and 282 s.

**What is slow now is the waiting.** In the last run no job worked for more than about 2 minutes, but the run took 346 s, as jobs
waited up to 210 s for a free machine. I take it that the other branches had them, but didn't look. Faster tests help only a little
there: fewer pushes at once would, or fewer jobs to a run. I changed neither.

**Failed by chance.** Of the 20 runs that failed last, 13 met the limit of five seconds (`own`, `tollcrab`, `gates`, `siege`), and in
7 a sound test failed. All tests were run five times, with both suites at once on four cores:

- **Sound:** painting the glass left no time for the music. It isn't painted there now, nor where keys, mouse and the save are tried.
- **A click that was made twice:** after a slow frame comes one without a step of the game. The test looked too soon, clicked again
  and came a page too far. It failed once in the five rounds. Browser tests wait for a step now, by one helper, `e2e/press.ts`.
- **Nothing else:** the unit tests passed in all of seven rounds, and the browser tests in 128 tries of 128 since.

Tried and left alone: to give `stepRun` the stats without copying them changes what the doorward's toll does, and to keep the plans of
rooms saves 1 ms for a castle.

### Round 3

**Waiting and running.** `checks (2)` ran for 78 to 89 s in the first runs after round 2, and for 138 to 177 s in the slow ones. It
had four of the longest files, by chance: Vitest deals them out by their names. In the same runs, jobs waited up to 161 s
for a machine. 20 jobs may run at once, which is five runs before and four now, and ten branches were pushed together.

Mended, in seconds of a processor here:

| | Before | Now |
| --- | --- | --- |
| The four files of rooms | 100 | 39 |
| The pair of bosses, all five fights | 42 with the old pair | 30 with the harder one, and four of the fights halved |
| The soaks | 51 | 40, and 48 with the trap rooms |
| The castles of the quirks | 83 with the trap rooms | 49 |

- **Rooms:** each room was searched several times, and each time the same jumps were tried again. Now each jump is tried
  once. What tries have in common until they turn is gone through once, and `down` only where something can be dropped
  through. With a hero that jumps lower, the same 111 tests fail as before. The bot finds its ways with the same code.
- **The pair:** the bot looks every four steps whether it is still safe, as before, but weighs all 24 plans only every eight, or
  as soon as it isn't. It won 51 fights of 51 without a hit. One that only looked every eight was hit in 2 of 24 fights.
- **Quirks:** in peace, the bot thought as often as the best one, and it went to every side room before the boss. Now it goes
  straight there, as the test asks if a castle can be won. The soaks go to side rooms with quirks.
- Nothing was moved to `main` alone: all soaks still run in each run. To halve the soaks and the castles on branches would
  save about 7% of a run, and their faults would come out only once merged.

**The 18 runs that failed:** 14 told only of something real: seven of the large files on `claude/sound`, the others of
mistakes in the work of a branch, or of drawing too much. In the other four there was chance, or a slow machine:

- the tollcrab (`claude/traps`) and later the pair (`main`) ran out of time by the clock. Only the processor counts now;
- the long fight (`claude/boss-c`, `claude/backgrounds`) did too. Round 2 mended that;
- a gamepad and the keys (`claude/backgrounds`, twice) were pressed for 80 ms, in which a slow machine draws no frame. The
  tests wait for frames now. At first they held a key for four, in which a slow menu repeats it: that failed here once.

**The aim of 90 s is met by four jobs of five, and only once they run.** At 4:56 UTC, 13 branches were waiting or running.
What would help most now is out of my hands: to push less often, or more than 20 jobs at once.

**Fewer machines?** Each costs 17 s to get ready, out of some 300 s for a run, so one less makes room for 6% more runs. The
unit tests have one more now: machines differ by a factor of two, and with two parts a slow one took 79 s and a fast one 41 s
for the same work. Less work, and fewer runs, shorten the queue more. Branches cancel their older runs already, 39 of
the last 200. 31 tested files that had been tested before, 19 of them empty commits: `[skip ci]` in their text avoids that.

## What is weak

- The whole run plays one seed, and one hero. Six other seeds passed here too, at the end.
- A frame that takes too long isn't noticed: limits for speed are claude/swift's, whose branch wasn't there yet.
- `clashes try` doesn't run the browser tests.
- `test:changed` finds nothing for `src/draw/hud.ts` or `src/sound/play.ts`, as no unit test has them. Only the browser does.

## For a person to judge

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
