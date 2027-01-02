# Bugs found with bots, third hunt

## Building a castle can't hang any more

`buildAnew` looked for a castle for as long as it took. Now it stops after 120 rounds of 40 tries and takes one that is less
choosy: halls of any kind, the way home or a side hall may be missing, and last of all halls of other areas.

- 17,318 castles built before the change (every lord, family ages to 1,000, traps, trials, lodgers, halls met lately): none
  hung. The worst took 3,004 tries and the slowest 0.27 s. The new end lies at 4,800 tries.
- 3,458 castles built before and after it: all the same. With no hall that fits, the new test hung before, and passes now.
- 233 runs in such last castles, with mishaps: no trouble.
- **Area 4 is the hardest** (333 tries in the middle, area 1 takes 19): only `spikeWell` and `twinTowers` of its 7 halls can
  have the way home. For the rooms job: give a third hall there a place for it.
- An error while a castle is built at home would also throw the save away (`foresee` in `game.ts`). None is left that I know of.

## Mended, each with a test that failed first

1. **A champion began inside a ceiling:** 5 castles of 11,817, always the Overdue in `inkDrip`. It stays an ordinary one there
   now: `docs/shots/bugs-3/overdue-before-now.jpg`. 17,869 castles later: none. Sieges had the same fault with an Omnibus.
2. **The second Lonesole boot could come in inside a wall.** Only in places I made up: no floor of the 77 halls does it.
3. **An error of the graphics card in every picture** in `twinTowers`, from a glow that had shrunk to nothing. Nothing wrong
   was to be seen, but the card was asked to draw far too much. Gone in the browser.
4. **Our own tools:** the bot broke off when it foresaw the end of a lord, and the tester took two quick swings for one.

## Played without finding more

- Every lord with every hero (90 pairs), the bot with four times the damage: all beaten within 2 minutes. Another 1,190 fights
  with mixed weapons, gear, finds, spells and ideas.
- 1,648 runs with mishaps, 689 with big monsters in low rooms, at doors and in swarms of up to 14, some before the mending.
- 113 sessions through all pages, with closing, leaving and going on. One session of 3 hours on end (35 heirs): no trouble,
  and neither the save, the memory nor the time for a step keeps growing.
- 9 pages in a real browser, 85 to 130 s each: after mend 3, no errors. Last, 385 of these runs and 7,528 castles with the newest main.

## For other jobs, not touched

- **Rooms:** who comes in by a door stands right on a monster: `ironingDay` door 1 (a sleeping Fortywink, 78 of 13,840
  entries, unhurt), `pendulumLoft` door 7 (Gavelkind), `toothyPassage` door 4 (Skylurk), `giantTable` door 4 (Sloshpot).
- **Rooms:** in `bellRopes` door 4, the toy ram hit who came in after 0.7 s, 5 times.
- **Hunter:** it can come in inside a slanting ceiling (1 run of 1,027, far from the hero, harmless).
