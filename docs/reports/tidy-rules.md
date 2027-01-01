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
- **`CI=1 npm run check` passed** after merging `main` with the three second lords: 13,267 tests. No pictures were compared, as no file
  that draws was changed.
- Nine files of tests went back to own-grandmother and touch-rule, who changed them while I did.

## What I would do next

1. **A lord is the dearest thing to add:** lord-1 changes 47 files that were there already, many by one line about that lord, such as
   `parts.ts`, `shotWays.ts`, `husband.ts` and `judge.mjs`. Those lines could stand in its own file. Lord-1, 2 and 5 are in now, so it can begin.
2. **Taking a shot away** is written out ten times, and belongs in `shots.ts`. **`keepSafe`** of four lords belongs in `foes/foe.ts`.
3. **The names of heroes** are typed out in `balance.mjs`, `judge.mjs` and `halls.mjs`: a new one is left out and nobody is told.
4. **Tests that still have helpers of their own,** as others were changing them: `high`, `ladle`, `clapper`, and most of heroes.

## Wishes for AGENTS.md

- **Working here:** `npm run same`, and `npm run clashes busy <folder>`. **Tests:** "What tests ask of a run is in `test/sim/look.ts`: look there and next to
  your test before you write a helper."
- **Something that happens:** its sound goes into the file of its kind in `src/sound/events/`, no longer into `play.ts`.
