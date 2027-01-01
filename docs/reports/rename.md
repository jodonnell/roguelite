# Heirs become ringers, in the code too

The screen said "ringers" already, the code still said heirs, family, legacy and kin. Now one script renames all of it, on
whatever `main` is like that day. This branch is its result on today's `main`. Nothing seen, heard or felt changes.

## How to run it
On a new branch from `main`, once the other sessions are merged:

1. `git checkout origin/claude/rename -- scripts/rename`, and commit that.
2. `node scripts/rename/rename.mjs prepare`, then `npm run prints keep` and `npm run films keep`, and commit what it changed.
3. `node scripts/rename/rename.mjs` takes two minutes. It moves files, mends imports, runs prettier and commits nothing.
4. Read its end: names that lead elsewhere (it should say "none"), game texts that changed, and old words that are left.
   If something is wrong, put back the code, add a line to `words.mjs`, commit it and go back to 3.
5. `npm run check`, `npm run prints` (alone, as it has a time limit), `npm run films` and `npm run same main`.

Don't merge this branch itself while others are open: it touches over 600 files. A branch that is still open afterwards
should take in `main` from before the rename, run the script, and then merge the renamed `main`. That last merge is untried.

## What is called what
- Heir is Ringer, Legacy is Guild, Ancestor is Gone, greatAunt is chairwoman, cousin is treasurer, heirloom is keepsake, and
  `src/sim/kin/` is `src/sim/fellows/`. `npm run balance` takes `guilds` and `ringers=6`.
- **Not as planned:** Legacy should have become Company, but `Company` is already who lives in the castle (`folk.ts`).
- **What stays:** font and pad families, the notary's family tree and will, pictures of ancestors, old reports, and
  `noFamily.test.ts`, which refuses these words on the screen.
- Saves start anew, under the key "guild". An old save, also with a run in it, was tried in a browser: no error.

## How it is proven
- On `main` with the cake (e5843c5b): `npm run check` and the 19 browser tests pass (with this VM's own Chromium). Of 11,573
  prints, 821 films and 70 games, none changed. The steps above, done as written, give exactly the files of this branch.
- On `main` with five open branches merged in (joined, oomph, art-high, upgrades-felt, stairs) all 14,230
  tests passed too. `kinder` clashed with these in `run.ts`, so it wasn't tried.

## What should follow in the texts for Claude
- `AGENTS.md`: the lines that `ringers.md` proposes, and "In code: `Ringer`, `Guild`, `Gone`, `fellows`."
- `crew-balancer/SKILL.md`, line 15: "heir 6 to 12" is "ringer 6 to 12". `crew-boss-designer/SKILL.md`, line 22: "a family" is "a guild".

**Simpler now:** one word for each thing, the same as on the screen. **Next:** run it on a quiet day, then delete `scripts/rename/`. It waits
because other sessions are changing the code right now.
