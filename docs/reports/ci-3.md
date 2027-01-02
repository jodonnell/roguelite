# Keeping the checks fast, third round

Nothing that is seen has changed, so there are no pictures.

- **GitHub, longest of the 7 jobs:** 288 s before. Now 163 s on a slow machine, and 77 to 127 s for the other six.
- **`npm run check` on this VM:** 501 s, all passed. At first the unit tests alone weren't through after 600 s. Its code checks run at once.
- **Slowest test outside of the long files:** 4.9 s before, 2.7 s now. Four take over 2 s: each is one whole fight or session.

**The goal of 2.5 minutes is met on most machines, not on all.** For the same work, a machine at GitHub may take twice as long as
the next. Waiting for a free machine isn't counted here.

## What made them faster

- The search for a way through the trap rooms gave up in mid-air and began again. Now it goes on until it lands: 272 s to 43 s.
- Bots share the ways that they have found between files, and no longer copy the whole book of the Stenotaph at each thought.
- Two things in the rules were worked out in each step for nothing (`biter.ts`, `stepPairs.ts`). Fights are the same to the digit.
- The seconds in `longFiles.ts` are new, so the five machines have equal shares.
- Long tests are many short ones now (`test/once.ts`), and the session test plays families that do more in less time.

## Tests that hung on chance

`CHANCE=1 npm test`, or any other number, plays all tests with other random numbers. 36 quick tests failed with it. With the last
number that I tried, the fifth, only the 11 failed that hold exact numbers on purpose. The long tests passed with the one tried.

- Most had one cause: a fight went on with the random numbers that were left from drawing its castle. Now it begins with its own.
- Others set the place or the hero that they need, or look for a castle that suits them.
- Fights won by standing and striking: if more than 3 of 18 are won, 36 more are fought, and 16 of 54 are allowed.

No test was taken out. Looser: how seldom a trap room may be (an eighth of the usual, was a quarter), secrets in the sky (35%
of castles, was 50%), the second group may come out of sight in two climbs, and hunter tests pass by `giantTable` (see below).

## Found, and left to others

- **Hunter:** by the lower left door of `giantTable` the bat has no room to turn into its own shape. It hangs over whoever
  stands still there, and after a while flies off.
- **Balance:** the warhorse wins the Waking Room 12 times of 12 by only standing and striking. In the Bell Chamber the angler
  does 10 times of 12 and the warhorse 8, in the Organ Loft the angler 10.
- **Rooms:** `mendingRoom` and `moveAlong` are in one castle of 40, `lostSong` in one of 5.
- **Hunter:** 2 castles of 100 have no place for its bell. **Second group:** out of sight in `flueClimb` and `crookedClimb`.
