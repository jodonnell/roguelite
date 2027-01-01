# Tidy long: the two files where all sessions met

Nothing that is seen, heard or felt has changed, but for two films that were broken.

## What was made simpler
- **`scripts/film/scenes.ts`** had 1,880 lines and has about 150: only the list. Each kind of film is a file and a line, in the
  order of the alphabet. What they begin with (`inRoom`, `put`, `alone`, the type `Scene`) is in `stage.ts`. All names are the same.
- **`src/draw/shots.ts`** had 1,240 lines and has about 145: how shots are shown, blamed and put away. Their pictures are in
  `shots/`: `bells`, `blot`, `fire`, `sent` (by the hero), `organ`, `bedding` and `ounce` are new. Each family is one line in
  `shots/index.ts`, which names its glass too, so none is forgotten when glass is painted ahead. The types tell of a missing picture.
- **Two films mended.** `rebound` ran past the lord and out of the hall, and `hall-torn` did too, which nobody knew. All films play now.
- **`round()` and `chance()`** are used in all files but those of the lords.
- **`npm run films keep` before a change, and `npm run films` after it,** tell in two minutes which films play differently. It draws
  nothing. It plays 400 steps of each, and 100 of whole fights, as a bot plays all of those in the same way.

## How it was proven
- Films: 800 of them, each event and all of the state, against `main` with the open signs in it. Only the two mended ones differ.
- Shots: all 63 looks, of friend and foe, in four ways of moving, at 15 ages: every place, size, turn and glass is the same, byte for
  byte, and so is the set of glass that is painted ahead. Only the order in which it is painted ahead is another.
- `npm run prints`: 5 are changed, `championShots`, `dishShots`, `hoardShots`, `againShots` and `insomniarchShots`, in files that are
  untouched. The tool asks them for a color that is none, and Pixi refuses that only every other time. They are asked in
  another order now. The old code answers the same if it is asked in that order.
- I looked at both mended films in a browser. The other films were not drawn.

## Good to know
- `npm run prints` may tell of `paintClouds` while the computer is busy, as it gives each function a second. Ask again when it is quiet.
- `src/sim/foes/huffkin.ts` and `duet.ts` need each other, and which is loaded first matters since the open signs: a script that loads
  the films before the game stops with "Cannot access 'gather' before initialization". The game itself loads them in the right order.

## Left alone
- `ring(...).slice(0, 24)` in the lords butlerfly, insomniarch and notarantula and in `shots/insomniarch.ts`, as tidy-lords is in those.
- The films of the lords still take the type `Scene` from `scenes.ts`, which hands it on from `stage.ts`.

## What I would do next
1. Once tidy-lords is in: those last ovals, and `Scene` from `stage.ts` everywhere, so that `scenes.ts` hands on nothing.
2. Undo the knot of `huffkin.ts` and `duet.ts`: what both need goes into a file of its own.
3. Have `prints` ask with a real color in place of a cutter where a color is wanted, so that the order no longer matters.
4. `BIGGER` and `SENT` in `shots.ts` name looks one by one. They could stand with each picture, if they grow.

## For AGENTS.md
- "Working here": "`npm run films keep` before you touch what films are made of, and `npm run films` after it, tell which play differently."
- "Adding to the game": "**A shot:** its look in `src/sim/shots.ts`, and its picture in the file of its family in `src/draw/shots/`, or in
  a file of its own with a line in `index.ts`. **A film:** a file in `scripts/film/` and a line in `scenes.ts`."
