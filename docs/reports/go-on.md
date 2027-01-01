# Whoever closes the page goes on at the last door

The run is kept at each door, and as the next part of the castle begins. The title then offers "Go on with Bettina" first,
and a small window shows her, where she is and her gold; a click on that goes on too. Everything else is as it was. Whoever
chooses to begin anew is asked once, in plain words: to give the run up counts as a fall. Pictures: `docs/shots/go-on/`.

- **No way around a fall:** a fall, a way home and a win go into the save in the very step in which they happen.
- **Two windows:** the newer one has the save. The older goes back to its title at its next step, and writes nothing.
- **Not kept:** the first room, as there was no door yet, and the castle of the day. That pays once a day, as before.
- **Thrown away quietly:** a run of other rules, or one that can't be read. Nobody counts as lost. If the storage is full or
  forbidden, the game goes on as ever, without a kept run.
- What was found after the last door lies there again. What a window or the soup taught since is learned again, not twice.
- **Cost:** 65 to 90 KB. To write and store it takes 2.3 ms here, 3.3 ms at half this speed and 6.5 ms at a quarter of it.
- **Tested** with 63 pairs of runs, one of them kept and read back, equal step by step to the end: all parts, heroes, weapons and
  knacks, finds, gear, basket, siege, hunter and lords. 350 more by chance were equal too. Also by pad, mouse and keys in a browser.
- **Joined** with boss-memory or small-mends, all tests pass; with lucky-one, all that had failed there, and the 63 pairs.

## For AGENTS.md

- All in a run is plain data, or `writeDown.ts` fails: no Map, Set, class or function. Nothing has to be added to a list.
- After reading back, a thing of the run is no longer the same object as a constant of the rules: compare names, not objects.
- Any change in `src/sim/` or `src/session/` throws away a kept run. To look at one for long, don't edit the rules meanwhile.
- Something new in a run gets a case in `test/tester/twin.test.ts`. `SOAK=100 FROM=1 npx vitest run twin` plays 100 by chance.
- The browser keeps `legacy`, `run` and `turn`, which says what window has the save.
