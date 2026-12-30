# Rooms

Twenty new rooms, 32 in all: 14 halls, 5 treasure rooms and a second room to start in. Pictures are in `docs/shots/rooms/`.

## What works

- **Shapes.** Winding shelves, a flue, an hourglass, a staircase, a basin, a wall down the middle, a table to fight on and
  under. Some side doors are high up now. Before, all were at the floor.
- **Leaves**, the new platform (`~` in a picture): a loose page that sags when it is stood on, tears after two thirds of a
  second, and is back after two and a half. A plunge goes right through it. It can be stood on again and again, so nothing is lost.
- **Treasure to earn.** `guardedHoard` and `hungryLoft` have foes, `paperVault` is a climb over leaves, and `thimbleWell` has
  spikes. `jarPantry` is the easy one: 14 jars and nobody there.
- **The tests** try real jumps with the slowest hero. In every room they find that:
  - each door can be reached from each other door without touching spikes, both with all leaves there and with all gone;
  - each jar and chest can be reached, if need be over leaves;
  - there is a way out of every place a hero can fall into, spikes included.
- In 2000 castles every room turned up. The rarest, `paperVault`, is in about one of seven, the most common halls in nearly half.

## What is weak

- I looked at all rooms in the browser, but played only bits of `paperBridge` and `paperVault`, by script. Nobody has fought
  through the rooms, so how hard they are and how much gold they give is a guess.
- The tests know nothing of foes. A room may be fair to walk through and still unfair to fight in.
- The tests open all the doors of a room. A castle walls some up, which isn't tried out.
- `guardedHoard` is no better paid than `honeyCellar`, which has two chests and no foes. One of them should change.
- Rooms with few doors fit in fewer places, so rooms with leaves are seen less often than the others, apart from `pageWell`.
- The test of the halls takes about 7 seconds, which is most of `npm run check`.
- Leaves have no sound. The events for it are there: `rustle` and `tear`.

## What changed outside the rooms

- **Two old rooms.** The new tests found the chest of `goldenNook` and two jars of `lowGallery` too high for a basic jump.
  Their platforms are lower now, or have a step.
- **Rules:** `leaves.ts` is new. `grid.ts` and `body.ts` know the cell `leaf`. A room's state has `leaves`, and its `grid`
  changes in place when one goes or comes back. `run.ts` calls `stepLeaves`, and `events.ts` has two more events.
- **Drawing:** `src/draw/leaves.ts` is new, with a few lines in `view.ts` and two cases in `effects.ts`. `room.ts` is as it was.
- **Tests:** those for each room moved to `test/sim/rooms/`, in two files that run at once.
- The same seed gives another castle than before, and may begin in `scullery`. Tests of other branches that count on a certain
  room for a seed can fail when this is merged.

## The browser tests on a cloud VM

`npm run test:e2e` doesn't start there: `package.json` asks for a newer Playwright than the VM has a browser for. Both tests
pass with the VM's own `chrome-headless-shell`, given as `executablePath` in a config that isn't committed.
