# Tidying the rules and the tests

Nothing that is seen, heard or felt has changed. Little was made twice in the rules, and much more in the tests. The rules and tests
lost 93 lines on balance. The two tools added 300.

## What the next session gains

- **`npm run same`** tells in half a minute whether the game still plays as on `main`: 67 games from the same seeds, with every event
  and all of the state. There are runs, fights with each lord, and tours through all rooms of a castle. `npm run same HEAD` is for
  what isn't committed yet. It noticed one number that was changed by a ten-millionth.
- **`npm run clashes busy src/sim`** lists the files that branches have changed that had a commit in the last 6 hours.
- **`npm run clashes` works on a cloud VM again.** It broke off there, as a VM has only the newest history.

## What was made one

- **Places in a room** for lecterns, blueprints and the seller: `spotsIn` in `stands.ts` instead of three walks over the floor.
- **Doors of hidden rooms:** `asksIn` (the hero holds up before it) and `turnBy` (it opens bit by bit), for three and seven files.
- **`clamp`, `smooth` and `middleOf`:** eight more copies are gone.
- **Words of the tests**, in `test/sim/look.ts`: `foesOf`, `foeOf`, `isFree`, `isReady`, `knacksIn`, `craftsIn`. `isFree` meant two
  things before. In some tests a key pressed then was lost, as the game stood still after a blow.
- **Helpers of tests:** `finds/swing.ts`, `secrets/openHall.ts`, `traps/stage.ts` and `session/playing.ts`.

## How it was checked

- **`npm run same`** after each step in the rules, and at the end: all 67 games are the same as on `main`.
- **All unit tests passed** after merging `main`. In a later full run two of 13,165 were over their 5 seconds, and nothing else was wrong:
  `tester/session` and `hunter/roads`. Alone they take as long on `main` as here, but the first needs 4.5 to 5.1 seconds on this VM.
  For claude/ci: it should do a little less.
- No pictures were compared, as no file that draws has changed.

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
