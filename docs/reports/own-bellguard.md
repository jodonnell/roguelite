# The bellguard: what he catches, he gives back
Only bots have played this: nobody has felt any of it, or heard the new sound. Clip and pictures: `docs/shots/own-bellguard/`.
**What only he does:** he stands still before the blow that all others run from. Duck in time, and his next hit has that whole
blow in it. Whoever gets it reels for 1.2 seconds, with bells ringing round its head, and each hit counts double.
## The three weakest things, worst first
1. **A caught blow was worth nothing to a lord.** His answer did as little as any hit: 9 to the Tollcrab. Now it does 79, and the
   harder they hit, the harder he does. A hit from above gives it back too, and it goes through a guard. Shots still fly back.
2. **Saved light was worth about one hit,** so there was no reason to save it. The ring of three lights is now 2.3 times as strong, of
   two 1.6 times. A charge into something too heavy to push no longer wastes it.
3. **His third hit took twice as long and did hardly more.** It is as slow as it was, as approved, but does 2 hits' worth, not 1.4.
## Each lord, by a bot that plays decently (18 fights each, before and after on the same main)
| lord | seconds | lives lost | won |
| --- | --- | --- | --- |
| Tollcrab | 55 → 44 | 1.1 → 0.7 | 44 → 78% |
| Huffkin and Dame Treble | 107 → 76 | 1.9 → 1.9 | 6 → 6% |
| Eiderdowager | 80 → 66 | 2.3 → 2.0 | 11 → 11% |
| Tallboyar | 58 → 55 | 0.7 → 0.8 | 67 → 61% |
| Hundredwight | 106 → 77 | 2.4 → 1.4 | 6 → 28% |
| Bridegone | 57 → 52 | 1.8 → 1.7 | 11 → 17% |
| Stenotaph | 135 → 107 | 1.9 → 1.6 | 6 → 28% |
| Nobody | 117 → 101 | 1.3 → 1.4 | 33 → 56% |

All are shorter, and four are won clearly more often. Part of it is the bot, which I taught to play him. His bell stops each attack of
each lord, if he ducks in time. Halls are as before: 86% cleared (105 each). Castles: 7.9 rooms, not 9.2 (28 each): likely chance.
A poor one (2000 gold) needed 86 seconds for the Eiderdowager, not 110. That and the clip are from just before the last merge.
## What a person must judge
- Does ducking within 11 steps (a fifth of a second, as before) feel fair, now that so much hangs on it?
- Does catch, give back, a few heavy hits stay fun, or is it all that one then does? Is the stop at the hit (12 steps) too long?
- Does the deep new bell sound as heavy as the hit looks?
## Files that others share
- `test/bot/`: what light is worth, when to duck, whom to hit. Two changes to it are in the same commits as the rules they are about.
- `scripts/film/doorward.ts` lends out its fights. New films: `bell-pays`, and `bell-at-crab` and so on for each lord.
## Proposed, and left over
- `greatScales.ts`: his bell falling into the free pan of the Hundredwight should weigh as much as the doorward's horse.
- Left over: his three finds weren't measured anew, and a beginner not since the last changes.
- Huffkin and Dame Treble, and the Eiderdowager, are still rarely won by him: that needs a look at those fights, not at his numbers.
## For AGENTS.md
- At the knack: "It may leave a lord open for a while, but then draws that on the lord, as the bellguard's `reeling` does."
- At the tests: "Who measures a hero teaches the bot first (`test/bot/ducking.ts`): a bot that plays him badly measures only itself."
