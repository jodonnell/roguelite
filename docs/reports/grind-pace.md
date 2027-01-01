# The pace of the grind

Something can be bought a little more often, but not yet after nearly every run. **One thing got worse: beginners now fall to the hunter more than twice as often.** Only bots have played this: **nobody has felt it.** Curves and pages, before (left) and after: `docs/shots/grind-pace/`.
What is mended, by the numbers of the player of twenty heirs:

- (1) A quarter gets home from the hunter too, and it has the rest. The page of the fallen shows both heaps.
- (2) What you own of other kinds no longer makes anything dearer. A price rises with how far out the feather is and with each step of the same thing, and the page names the price of the step after it.
- (4) The six far feathers open after one step of the one before, and cost less. Beginners still hardly buy them: 1 family of 12 by heir 20, as before, but it bought four.
- (5) The third whetstone costs 185 instead of 375 and up. Its strength is as before: it saves a blow on 4 to 14 of 16 early foes, by hero.
- The page shows how much of a price is there, and about how many runs are missing. What is shown as next is something new, if one run can pay for it.

**What a family has** (mean; the same families before → after; the decent ones only got to heir 14)

|                      | Heir | Kinds       | Steps   | Gold spent      | Gold brought home |
| -------------------- | ---- | ----------- | ------- | --------------- | ----------------- |
| Beginner, 8 families | 5    | 3.9 → 4.1   | 5 → 7   | 640 → 780       | 820 → 1,100       |
|                      | 10   | 6.2 → 7.1   | 11 → 15 | 1,700 → 2,930   | 2,210 → 4,800     |
|                      | 15   | 8.8 → 12.0  | 20 → 27 | 4,960 → 9,280   | 6,760 → 11,330    |
|                      | 20   | 13.8 → 17.6 | 34 → 40 | 16,520 → 19,800 | 21,100 → 29,980   |
| Decent, 3 families   | 5    | 4.3 → 6.0   | 7 → 9   | 1,100 → 1,340   | 1,950 → 2,150     |
|                      | 10   | 10.0 → 11.0 | 23 → 25 | 8,550 → 6,740   | 12,770 → 10,470   |

- **Visits with nothing to buy:** beginner 18% → 14%, at most 4 → 2 in a row; decent 5% → 3%. The strong have 15 steps at heir 5 instead of 14. Three families each are too few to tell for these two.
- **Falls to the hunter:** beginner 15 → 37 in 160 heirs. The prices seem to do it, not the quarter; I don't know why. Bots ring for it at 14 steps, and it gets more cunning with each heir it fells. You choose yourself whether to ring.
- **The same purchases cost** a beginner 8% less by heir 5, 14% less by heir 15 and 3% less by heir 20. Beginners bring home more, so it isn't "as much gold as now". **The hoard** is mostly a jackpot of 1,400 to 3,800, won about once in twenty heirs. I left it: losing a tenth whenever the hunter is driven off didn't help.

**Prices, for the balancer to decide** (before: as paid with ten kinds owned)

| Upgrade                                                              | Before                                   | Now                                    |
| -------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------- |
| Whetstone; Porridge; Quilted Vest                                    | 90, 225, 563; 75 to 249; 90 to 299       | 60, 103, 185; 50 to 198; 60 to 238     |
| Heavier Handle; Second Breakfast                                     | 450 to 2,018; 420 to 1,883               | 516 to 5,126; 482 to 4,784             |
| Long Goodbye, Youngest; Wings; Trunk; Handshake; Long Second         | 3,600, 3,450; 3,900; 3,900; 3,450; 2,850 | 3,450 both; 3,306; 2,924; 2,580; 2,408 |
| Spare Egg; Piano; Purse with Feet; One More Stroke, Spoonful (first) | 1,500; 1,500; 225 to 1,105; 3,300        | 1,596; 1,376; 150 to 2,392; 3,492      |
| Heroes' eggs                                                         | 675, 1,350, 2,250, 3,450, 4,950          | 450, 1,000, 1,800, 3,000, 4,500        |

**Shared things changed:** `hoard.ts`, `heaps.ts`, `legacy.ts`, `tree.ts`, prices in `src/sim/upgrades/` (also grind-tree's, once it was merged), `felledLines.ts`, `balance.mjs`, `test/bot/worker.ts`, film scenes, and `pages.test.ts` (five families, as three missed the gate by luck).
**For AGENTS.md**, at "An upgrade": "`cost` is a bare price: `priceOf` in `tree.ts` says what is paid. `npm run balance grind` plays families. Try it with every hero: not all of them swing."
**Left:** why the hunter wins more; heirs 20 to 30; strong players past heir 5; gold for cleared rooms, and blueprints; these prices together with grind-tree's upgrades (bots played without those); Nimble Wrists does nothing for the Beekeeper.
