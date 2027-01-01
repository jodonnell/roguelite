# The bellguard: what he catches, he gives back
Only bots have played this: nobody has felt any of it, or heard the new sound. Clip and pictures: `docs/shots/own-bellguard/`.

**What only he does:** he stands still before the blow that all others run from. Duck in time, and his next hit has that whole
blow in it. Whoever gets it reels for 1.2 seconds, with bells ringing round its head, and each hit counts double.
## The three weakest things, worst first
1. **A caught blow was worth nothing to a lord.** His answer did as little as any hit: 9 to the Tollcrab. Now it does 56, and the
   harder they hit, the harder he does. A hit from above gives it back too, and it goes through a guard. Shots still fly back.
2. **Saved light was worth about one hit,** so there was no reason to save it. The ring of three lights is now 2.3 times as strong, of
   two 1.6 times. A charge into something too heavy to push no longer wastes it.
3. **His third hit took twice as long and did hardly more.** It is as slow as it was, as approved, but does 2 hits' worth, not 1.4.
## Each lord, by a bot that plays decently (18 fights each)
Both on the latest main. Open: the "before" of the last four lords is still being measured.
| lord | seconds | lives lost | won |
| --- | --- | --- | --- |
| Tollcrab | 55 → 44 | 1.1 → 0.7 | 44 → 78% |
| Huffkin and Dame Treble | 107 → 76 | 1.9 → 1.9 | 6 → 6% |
| Eiderdowager | 80 → 66 | 2.3 → 2.0 | 11 → 11% |
| Tallboyar | 58 → 55 | 0.7 → 0.8 | 67 → 61% |
| Hundredwight | ? → 77 | ? → 1.4 | ? → 28% |
| Bridegone | ? → 52 | ? → 1.7 | ? → 17% |
| Stenotaph | ? → 107 | ? → 1.6 | ? → 28% |
| Nobody | ? → 101 | ? → 1.4 | ? → 56% |

Fights are shorter, but only some are won more often. A part of the gain is the bot, which I taught to play him better.
Whole castles went no better: 7.9 rooms cleared, and 9.2 before (28 runs each, 1800 gold). That may be chance.
Before the last merge, the Eiderdowager took a poor bellguard (2000 gold) 86 seconds, and 110 before my changes.

What a person must judge:
- Does ducking within 11 steps (a fifth of a second) feel fair, now that so much hangs on it? I left it as it was.
- Does catch, give back, a few heavy hits stay fun for a whole fight, or is it all that one then does?
- Does the deep new bell sound as heavy as the hit looks, and is the stop at the hit (12 steps) too long?
## Files that others share
- `test/bot/`: what light is worth, when to duck, whom to hit. Two changes to it are in the same commits as the rules they are about.
- `scripts/film/doorward.ts` lends out its fights. New films: `bell-pays`, and `bell-at-crab` and so on for each lord.
## Proposed, not done
- `greatScales.ts`: his bell falling into the free pan of the Hundredwight should weigh as much as the doorward's horse.
- Lords could tell by sound which blow is hardest, as that one is now worth waiting for.
## For AGENTS.md
- At the knack: "It may leave a lord open for a while, but then draws that on the lord, as the bellguard's `reeling` does."
- At the tests: "Who measures a hero teaches the bot first (`test/bot/ducking.ts`): a bot that plays him badly measures only itself."
## Left over
- His three finds weren't measured anew. A beginner neither, since the last two changes.
