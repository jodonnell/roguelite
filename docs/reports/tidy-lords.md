# Tidying the lords

A new lord changes about 25 files that are there already. It was about 50. Nothing that is seen, heard or felt has changed.

Files changed that were there before, without docs: **lord-1 49, now 25; lord-2 50, now 25; lord-5 49, now 24.**
The first number is what git says of each merge. The second is the same list, counted by hand, without the 31 files that ask the lord itself, and with the 5 lists that are new.
About half of what is left is one line in an `index.ts`. The rest is its glass, furniture, room, film and bot.

## What was made simpler

- **A lord says all about itself in three files of its own,** under its name: `src/sim/lords/` (part, hall, what it is made of, pocket, gossip,
  attacks, shots), `src/draw/lords/` (words, hat, end, plate, what it throws) and `src/sound/lords/` (piece, door, warnings, shots).
- **Its antics** are in `src/draw/effects/antics/`, and **what lies before its door** is `sign` in the file of that door.
- **The types ask for what is missing.** I added a made-up lord to the rules of a copy, and they named six places that lacked it. They don't
  ask for its antics and a voice of its own, as not every lord has those.
- **Scripts ask the rules** for heroes, halls and lords (`scripts/rules.mjs`), and so do the films of how each lord comes, turns and ends.
  `balance` took the number of a hall for that of a part: mended.
- **`takeAway` in `shots.ts`** for twenty copies of one line, and **`keepSafe` in `foes/foe.ts`** for five.

## How it was checked

- **Rules:** `npm run same` after each step, 70 of 70 games. **Drawings and sounds:** of 11,546 prints only the gates changed, which have their
  sign now, and two lists that are shorter. Doors, pieces and shots gave the same 38,186 notes, and plates and words the same as on `main`.
- **Films:** `npm run films` after the last merge: all 803 are the same as on `main`.

## What I would do next

1. **`test/bot/`, left alone for player-level, which is in now:** `THROWN_BY` in `measure.ts` and `SENT_BACK` in `bot.ts` can be read from `shots` of the lords, the
   numbers by lord in `forecast.ts` typed by `LordName`, and `isLord` taken from `src/sim/lords`. `scripts/replay/` names no lord: nothing to do.
2. **`src/draw/shots/`, left alone for tidy-long,** is by family now. What only a lord throws could go by lord, as its colors and sounds do.
3. **`ownWays.ts`, `shotWays.ts` and `stepShots.ts`** still name shots of lords that fly in a way of their own.
4. **The spoon of the Notarantula has no words** on the page after a run: `called` is null there. Four lords have no `felled` line of their own.
5. **`duet.ts` and `huffkin.ts` import each other:** whoever loads `duet.ts` first gets an error.
6. **`npm run prints` says at times that `paintClouds` has changed.** It takes about the one second that the tool allows.

## Wishes for AGENTS.md

- **A lord:** "`src/sim/lords/`, `src/draw/lords/` and `src/sound/lords/`, beside what each foe has. Ask these for what is about one lord, and never
  write its name into shared code. Its antics are in `effects/antics/`, its door in `lordDoors/`, its wind-ups in `test/sound/windups.ts`."
- **Working here:** "`npm run same`, `prints` and `films` tell whether anything has changed."
