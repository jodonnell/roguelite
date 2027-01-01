# Tidying the rules and the tests

Nothing that is seen, heard or felt has changed. Little was made twice in the rules, and much more in the tests. The rules and tests
lost 93 lines on balance. The two tools added 300.

## What the next session gains

- **`npm run same`** tells in half a minute whether the game still plays as on `main`: 67 games from the same seeds, with every event
  and all of the state. `npm run same HEAD` is for what isn't committed yet. It noticed a number changed by a ten-millionth.
- **`npm run clashes busy src/sim`** lists what branches with a commit in the last 6 hours have changed. `npm run clashes` works on a
  cloud VM now, where it broke off.

## What was made one

- **Places in a room** for lecterns, blueprints and the seller: `spotsIn` in `stands.ts` instead of three walks over the floor.
- **Doors of hidden rooms:** `asksIn` (the hero holds up before it) and `turnBy` (it opens bit by bit), for three and seven files.
- **`clamp`, `smooth` and `middleOf`:** eight more copies are gone.
- **Words of the tests**, in `test/sim/look.ts`: `foesOf`, `isFree`, `isReady` and others. `isFree` meant two things before.
- **Helpers of tests:** `finds/swing.ts`, `secrets/openHall.ts`, `traps/stage.ts` and `session/playing.ts`.

## How it was checked

- **`npm run same`** after each step in the rules, and at the end: all 67 games are the same as on `main`.
- **All tests passed here** after merging `main`. Then I gave nine test files back to own-grandmother and touch-rule. The last full run
  here failed in one of 13,165: `tester/session` took 6 seconds of a processor where 5 are allowed. Alone it takes as long on `main`, and
  `claude/joins` has mended it already: with that file it passes. Lint, types, formatting and knip pass. No pictures were compared.

## What I would do next, once the branches are in

1. **A lord is the dearest thing to add:** lord-1 changes 47 files that were there already, many by one line about that lord, such as
   `parts.ts`, `shotWays.ts`, `husband.ts` and `judge.mjs`. Those lines could stand in its own file. It had to wait for lord-1, 2 and 5.
2. **Taking a shot away** is written out ten times, and belongs in `shots.ts`. **`keepSafe`** of four lords belongs in `foes/foe.ts`.
3. **The names of heroes, spells and quirks** are typed out in `balance.mjs`, and those of heroes in `judge.mjs` and `halls.mjs` too.
   A new one is left out there and nobody is told.
4. **Tests that still have helpers of their own,** as others were changing them: `high`, `ladle`, `clapper`, `everyHero`, four of finds,
   and those of the angler, beekeeper, bellguard, grandmother and miller.

## Wishes for AGENTS.md

- **Working here:** `npm run same`, and `npm run clashes busy <folder>`.
- **Tests:** "What tests ask of a run is in `test/sim/look.ts`: look there and next to your test before you write a helper."
- **Something that happens:** its sound goes into the file of its kind in `src/sound/events/`, no longer into `play.ts`.
