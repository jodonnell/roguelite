# The full run at GitHub, faster again

## Before and now

| At GitHub                                | Before                   | Now                      |
| ---------------------------------------- | ------------------------ | ------------------------ |
| Full run on `claude/joined`              | 180 to 310 s, newest 259 | about 150 s expected     |
| Longest job with unit tests              | 255 s                    | 146 s                    |
| Longest job with browser tests           | 120 s                    | 118 s, with lint, types  |
| Longest single test, which may take 60 s | 63 s                     | 30 s                     |
| Longest plain test, which may take 5 s   | over 5 s, four failed    | 2.8 s, but for `session` |
| `goOn` in a browser, which may take 75 s | 42 s, at most 58         | 6 to 10 s                |

150 s is the longest of the seven jobs in the last run that ended (53219391796); no run of `claude/joined` has them yet. In it
one test of `session` still took 5.0 s: it plays other families since, about 1.5 s each here, but the run after that was
cancelled. A working branch takes longer, as two parts wait for two others. A slow machine may still need over three minutes.

## What was done

- **Five machines share the unit tests**, not three. Lint, types and such moved to the first half of the browser tests. So the
  full run has seven jobs. Quick runs of working branches have eight places, not ten, to leave room for that.
- **The seven failed runs of `claude/joined` that I read first were over a time limit,** and had found no bug. Two later ones are
  right to fail: `limits.spec.ts` sees that the three new titles aren't painted.
- **Made to do less:** `everySlant` (16 to 2 s here) asks Vitest only when something is wrong, and `watch.ts` writes down where a
  bad number is only when there is one. `goOn` in the browser draws nothing while it only has to get somewhere.
- **Split:** the soaks, the castles of `me`, `feathers`, `tell`, `pages`, `ground`, `high`, `lay`, `ajar` and `session` have a test for
  each seed, family or part. The time of one no longer counts for the others.
- **Other seeds:** `session` plays families that come to more doors: 21 runs are gone on with, not 5. `again` plays 300 steps, not 420.

## Is as much caught as before?

I broke the rules on purpose in 27 places, and ran the old and the new tests that I had changed (but for `me`, which asks the same) on each:

- 22 were caught by the same files before and now. One more hangs the tests, before and now.
- Three were caught by neither, but by tests that I left alone: `body`, `writeDown` and `goOn` of the session.
- One was caught by neither: a lord's opening of which always as much is left. `opening.test.ts` catches it now.

Left alone: one castle of the quirks (a warhorse, with `hearsWaltz`) gets stuck at the first try and is won at the second.
The longest files are now `stenotaphBot1` and `2`, with 90 to 100 s: split them first if the run gets slow again.
