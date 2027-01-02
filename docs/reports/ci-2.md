# The full run at GitHub, faster again

## Before and now

| At GitHub                                  | Before                   | Now                     |
| ------------------------------------------ | ------------------------ | ----------------------- |
| Full run on `claude/joined`                | 180 to 310 s, newest 259 | about 150 s, see below  |
| Longest job with unit tests                | 255 s                    | 146 s                   |
| Longest job with browser tests             | 120 s                    | 118 s, with lint, types |
| Longest single test, which may take 60 s   | 63 s, and failed by it   | 30 s                    |
| Longest plain test, which may take 5 s     | over 5 s, four failed    | 2.8 s                   |
| `goOn` in a browser, which may take 75 s   | 42 s, at most 58         | 6 to 10 s               |

A full run on a working branch takes longer than on `claude/joined`: the last two parts wait for the first two there, so
that it never has more than five machines. Machines at GitHub differ by up to twice in speed: a slow one may still
take more than three minutes.

## What was done

- **Five machines share the unit tests**, not three. Lint, types and such moved to the first half of the browser tests. So the
  full run has seven jobs. Quick runs of working branches have eight places, not ten, to leave room for that.
- **The seven failed runs of `claude/joined` that I read were all over a time limit.** None had found a bug.
- **Made to do less:** `everySlant` (16 to 2 s here) asks Vitest only when something is wrong, and `watch.ts` writes down where a
  bad number is only when there is one. `goOn` in the browser draws nothing while it only has to get somewhere.
- **Split:** the soaks, the castles of `me`, `feathers`, `tell`, `pages`, `ground`, `high`, `lay`, `ajar` and `session` have a test for
  each seed, family or part. The time of one no longer counts for the others.
- **Other seeds:** `session` plays families that come to more doors: 21 runs are gone on with, where it was 5.
- **Less than before:** the bot in `again.test.ts` plays 300 steps, not 420.

## Is as much caught as before?

I broke the rules on purpose in 27 places, and ran the old and the new tests that I had changed on each:

- 22 were caught by the same files before and now.
- One makes loot lose its number, and hangs the tests, before and now.
- Three were caught by neither, but by tests that I left alone: `body`, `writeDown` and `goOn` of the session.
- One was caught by neither, and I looked no further: a lord's opening that never says how much of it is left.

`me` is left out of this: it plays the same seeds and asks the same as before.

## Left alone

- One castle of the quirks (a warhorse, with `hearsWaltz`) gets stuck at the first try and is won at the second.
- `stenotaphBot1` and `stenotaphBot2` are the longest files now, with 90 to 100 s: split them first if the run gets slow again.
