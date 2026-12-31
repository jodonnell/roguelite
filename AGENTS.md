# AGENTS.md

## Working here

- `npm run check` runs lint, types, formatting, unused code and unit tests. `npm run test:e2e` tests the built game in a
  browser. While working, `npm run test:changed` runs only the tests that a change affects. `npm run test:slowest` lists
  the slowest.
- Somebody works at this computer, so the unit tests leave half of its cores free, and the browser tests let all else go
  first. On a cloud VM nobody does: put `CI=1` before them there.
- Files over 5 MB are refused, also if a later commit deletes them. Name the files that you add: no `git add -A`.
- `npm run clashes` tells which branches clash, and in which files; `npm run clashes try <branch> <branch>` whether they
  still pass once joined. Neither changes anything here.
- Commits are atomic: I review them one by one.
- We don't use pull requests: finished work is merged straight into `main`. Don't open one or offer to.
- Saves can be trashed: nobody plays this yet but me. Write no upgrades, warnings or tests for old saves.

## Code

- `src/sim/` has the rules of the game, and is pure: no browser, clock, `Math.random` or imports from outside it. Lint and
  `tsconfig.sim.json` refuse them. Time is counted in steps, and random numbers are drawn from a seed kept in the state.
- `src/session/` runs those rules in fixed steps. `src/draw/` shows them with Pixi. Neither decides what happens.
- `src/sound/` makes all that is heard, with Web Audio and no recordings. `cues.ts` finds out what is to be heard from what
  changed in the game, and `play.ts` says how it sounds. It decides nothing either.
  In `music/`, each part of a piece says from which color of the room on it plays along.
- Import images, fonts and sounds from `assets/` in code, so that each build has them. Don't write their paths as text.

## Adding to the game

Each item is one file and one line in the `index.ts` next to it. Copy the file of one that is like it. Whatever is drawn has
a second file and line, under the same name, in `src/draw/`. Run `npm run typecheck` then: it tells what else needs a line for
it, such as a tale. A drawing takes its sizes and times from the rules, and doesn't repeat them.

- **A foe:** `src/sim/foes/`, `src/draw/foes/` and a test in `test/sim/foes/`. Give it a `mark` that no other has, and put
  that mark in the pictures of rooms. Its `act` sets the mood and the speed. Every attack goes "windup", "strike", "rest": the
  drawing warns during a wind-up, and a test checks that there is one. `src/sim/foes/foe.ts` has what foes share.
  It has a plain voice until it gets its own in `src/sound/foes/`: the wind-up is a warning, so it is heard too.
- **A hero:** `src/sim/heroes/` and `src/draw/heroes/`. It only says how it differs from `PLAIN_STATS`.
  What is heard when it is hurt is in `src/sound/heroes/`.
- **A knack**, which is what only one hero can do, on the spell key: `src/sim/heroes/knacks/`, with its state as plain data in
  `hero.knack`. `knack.ts` there says when each part of it is called. Its picture and its gauge at the health bar are in
  `src/draw/heroes/knacks/`, its poses are `moves.knack` of the hero's glass, and its sounds are in `src/sound/knacks/`.
  It tells of itself with "knack" events, each with a `what` of its own.
  It hits with `hitIn` or `hurtFoe` of the kind "knack", as strongly as `ownStats(run)`, and learns by the kind of a blow what
  the weapon does: so it works with each that is found. Tell its key in the hero's `knack`; `duo.test.ts` and `finds.test.ts` play it.
- **A weapon:** `src/sim/weapons/` and `src/draw/weapons/`, and a test in `test/sim/weapons/`. It says how it is fought with,
  where that isn't as with a sword (`PLAIN_WEAPON` in `stats.ts`). The hero keeps its body, and its `hand` says how strongly,
  how fast and how far it swings whatever it finds. What a hero sets out with is in its own stats: `own.test.ts` holds those
  fast. Its glass points right from the hand, and a test checks that its tip is where the rules hit, for every hero.
- **A quirk:** `src/sim/quirks/`. `change` changes the stats before a run, `step` does something in every step.
- **An upgrade:** `src/sim/upgrades/`. It changes the stats too, and has a feather of its own in the tail of the hen. Until it
  gets a picture in `src/draw/upgrades/`, a plain stone stands in for it.
- **A room:** `src/sim/rooms/`, as a picture of marks, which `template.ts` explains. Copy `dryDock.ts` or `twoStairs.ts`.
  - It is 1 to 3 screens of 32 by 18 marks each way, and whole screens of `%` aren't there, for an L or a ring. Each side of
    each screen may have a door.
  - `/` and `\` are slopes: alone they rise by 1 cell in 1, two side by side by 1 in 2. Right under `#` they are a ceiling.
    Write a picture that has `\` with `String.raw`.
  - `ledges`, `greats` and `slopes` give marks of your own a word, such as "beam" or "barge", for the drawing alone. How a word
    looks is one file and one line in `src/draw/glass/ledges/` or `src/draw/glass/greats/`. Read a room with
    `readPicture(room)`, not `readPicture(room.picture)`, or its own marks are lost.
  - The tests find out whether every door can be reached with a basic jump: what is stood on is at most 3 cells above the last.
  - Something in a room may be far out of sight. Foes a screen away rest, and `castle.ts` counts screens, not rooms.
- **A piece of furniture**, which is played with: `src/sim/furniture/`, `src/draw/furniture/` and a test in `test/sim/furniture/`.
  `piece.ts` says what it may do. A room names it in `furniture`, for a number in its picture. If it can come to rest
  elsewhere, tell `test/sim/rooms/poses.ts`, or the test of the doors doesn't know.
- **A trap**, which the castle sets: `src/sim/traps/`, `src/draw/traps/`, a warning in `src/sound/traps.ts`, a plan in
  `test/sim/traps/plans.ts` and a test beside it. It warns as foes do. A room says in `traps` which cells it has for itself.
- **A found spell:** `src/sim/spells/`, `src/draw/spells/`, a note in `src/sound/spells.ts` and a test in `test/sim/spells/`.
- **A find**, which is a treasure for the rest of a run: `src/sim/finds/` and `src/draw/finds/`, and a test in `test/sim/finds/`.
  It is told what happens by the events. `harm.ts` has how finds hurt foes, count, rest and put things down.
- **A champion** of a kind of foe: `src/sim/champions/` and `src/draw/champions/`, under the name of that foe. It has one trick
  of its own, with a wind-up.
- **What two foes do together:** `src/sim/pairs/`, and who does it in `test/sim/pairs/pairs.test.ts`.
- **One of the folk**, who live in the castle and don't fight: `src/sim/folk/`, `src/draw/folk/` and a test in `test/sim/folk/`.
  `folk.ts` says what each has to say. Walking on is always the first answer, and costs nothing.
- **A set of gear:** `src/sim/gear/sets/` and `src/draw/gear/sets/`, a line in `src/draw/gear/index.ts` and `colors.ts`, and
  in `src/sim/gear/powers/` what wearing it does beyond stats. `test/sim/gear/powers.test.ts` plays it.
- **A trinket**, which the magpie steals: `src/sim/trinkets/` and `src/draw/trinkets/`. `POCKETS` says which foe has it.
- **A stat**, for what no stat does yet: in `src/sim/stats.ts`, with the value at which it does nothing in `PLAIN_STATS`.
- **Something that happens** and is to be seen: push an event in the rules (`events.ts`), show it in the file of its
  kind in `src/draw/effects/`, and give it a sound in `src/sound/play.ts`.

`/?debug&seed=5` starts from that seed if there is no save, and puts the game in the console as `game`.

## Tests

- In `src/sim/`, use strict TDD: a failing test first, then the least code that passes it. Elsewhere, test what is worth it
  while the game is still being found.
- Test what happens, not the numbers it happens at: "the guest reaches the room", not "the guest is at (128, 416) at step 412".
- When a test needs a place or a time, work it out from the game's constants.
- A browser test checks only what needs a browser. Looks get no test: show me a screenshot.

## Working in the cloud

Big pieces of work can go to a cloud VM of their own. Do small jobs, merging and deploying on this computer.

- **Start one** from a pushed branch, as the VM gets it from GitHub. It needs a terminal:
  `tmux new-session -d -s cloud-<job> 'claude --name "vm-<worktree>-<job>" --cloud "$(cat <file with the task>)"; sleep 60'`,
  and read its id with `tmux capture-pane -p -t cloud-<job>`. Don't use the Agent tool's `isolation: "remote"`: that ran locally.
- **The task says all of it:** what to build, what is decided, to follow this file, and to push only its own `claude/<job>`
  branch, early and after each commit. What wasn't pushed is lost when an idle VM is cleared away.
- **Read along** with `mcp__claude-code-remote__list_events`, and talk to it with `SendMessage`.
- **Nobody is told when it is done.** Have it push an empty commit named `Done: ...` last, and wait for that in the background,
  for 75 minutes at most without a push. One can freeze: start another from what it had pushed, and tell the old one to stop.
- **It never writes back.** A cloud session sends nothing to a session on this computer, also not in answer to a message, and
  asks the user nothing: that needs an approval each time. It pushes, and says the rest in its report and closing message.
- **It runs nothing that waits for an approval,** as then it stands still until I come by. So it changes nothing inside `.git/`,
  and leaves its temporary files where they are, each round in a new folder, instead of deleting them with `rm` and a wildcard.
- **Whoever started it** checks its branch, merges the latest `main` into it, sees the tests at GitHub pass, and merges it.
  A cloud session never pushes to `main` or `deploy`.
- `scripts/cloud-start.sh` gets Node and the packages ready there, and does nothing on this computer.
