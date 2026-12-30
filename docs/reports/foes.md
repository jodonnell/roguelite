# Foes

Six new foes, a small one that comes out of one of them, and four new halls. Pictures are in `docs/shots/foes/`.

| Foe            | Mark | What it asks                                                                                                                    |
| -------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Buttress**   | `g`  | Get round it. A brass goat of a bookend: blows on its brow clang. Hit it from behind, from above, or while a missed ram dazes it. |
| **Omnibus**    | `m`  | Choose when to fell it. A book of books that leaps on heroes, and falls apart into three leaflets (`l`). Run under the leap.      |
| **Puddlewick** | `w`  | Mind the floor. A candle that tips over and leaves a row of burning wax for 3.5 seconds. Jump it, or fight from the other side.   |
| **Dingle**     | `d`  | Choose whom to hit first. A bell that rings a ward around all others, which takes one blow. A blow in its wind-up silences it.    |
| **Clonk**      | `k`  | Look up, and keep moving. A clock's weight that creeps along the ceiling and drops. Step aside, and hit it while it lies there.   |
| **Overdue**    | `v`  | Give chase. A librarian's ghost that fines you 30% of your gold and flees with it. Fell it to get all of it back.                 |

## Rooms

New halls:

- **Bell ropes:** a dingle wards a buttress and an omnibus.
- **Wick walk:** two puddlewicks burn the floors while a biter hunts in the air.
- **Fine desk:** an overdue, with a buttress on the desk in the middle and a puddlewick beside it.
- **Weight loft:** three leaflets keep you busy under two clonks.

Attic beams, hanging lamps, ink drip, long shelves, low gallery and spike well got new mixes. Book stairs and twin towers
are as they were, so that a castle still has plain fights.

## What works

- Every attack has a wind-up of 26 steps or more, with a pose of its own. A test checks all foes for a warning.
- A clonk also shows on the floor where it will land, as it hangs where nobody looks.
- The foes work on each other's ground: a ward on a buttress takes a blow from behind to break and more to fell it, and
  chasing an overdue leads through the wax.

## How it was tried

- A simple bot fought each foe and each hall in the rules, with every hero. It cleared bell ropes, fine desk and weight loft
  each time. It is bad at climbing, and left foes on high shelves in wick walk, and also in halls that I didn't touch.
- Bell ropes, fine desk and weight loft were played in a browser by a script that pressed keys. No person has played any of
  it, so how it feels is for you to judge.
- That led to four fixes: a buttress bounces off a wall it rams, as it used to shut heroes in the corner; the sign over a
  clonk was above the screen; leaflets were hit by the second cut of the Magpie's swing; and one flew into the hero.

- `npm run test:e2e` as it is could not start on this VM, as the project's Playwright wants a newer browser than the one
  there. Both browser tests pass with the headless Chromium that is installed.

## What is weak

- Numbers for health, damage and gold are first guesses. The buttress and the clonk cost the bot the most health.
- A lone dingle is harmless and sinks to the hero. That is meant as a joke, but it may feel like a chore.
- An overdue that has your gold only runs to and fro over your head. It keeps the gold if you leave and come back, but dies
  with it if your heir does.
- Leaflets are small, and hard to see before a jar.
- A clonk in the upper left corner is behind the health bar. Its mark on the floor still shows.
- Foes make no sound.

## Changed outside of my job

- **A bug that was there before:** walkers could leave through an open side door for good, and their room could never be
  cleared. `stepFoes.ts` now keeps all foes in their room.
- `foes/foe.ts`: a kind of foe can say `guards`, `splitsInto` and `steals`. A foe has `isWarded`, `safeSteps` and `purse`.
  `flyBy` moved here from the biter.
- `hurt.ts`: guards, wards, splitting and fines.
- `shots.ts`, `stepShots.ts`: a shot can lie still and go out by itself (`lasts`), and burning wax isn't cut by a swing.
- `loot.ts`: `scatter` is now `scatterGold`, and exported.
- `events.ts` and `draw/effects.ts`: `clang`, `ring`, `wardBroke` and `fine`.
- `draw/foes.ts`: the ward, the chains (`draw/chains.ts`), and warnings that stay on the screen. `draw/things.ts`: the wax.
- The `index.ts` of foes and rooms, for each new one.

The hero is as it was.
