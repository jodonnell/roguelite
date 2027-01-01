# Miller: a stone that no hit gets down, and flour in the face of lords
Only bots have played this. Nobody has felt it, and nobody has heard the two new sounds.

**The three weakest things, worst first, and what was done:**
1. **A hit threw his best blow away.** He holds his stone up for two thirds of a second, and 5 or 6 of 7 hits came just then.
   Now the stone stays up: the hit costs him health (a fifth less), goes into the stone, and fills it at once.
   This counts from the heave on, so in the first 8 steps of holding he can still be stopped.
2. **His flour meant nothing to a lord.** A cloud that goes off while a lord strikes now goes up in its face: it hits as hard as a
   great one and stops what a mighty blow stops. It also takes down the books of the Stenotaph, and it and his quake press
   the scales of the Hundredwight. A full smash grinds a whole new handful. [backfires.jpg](../shots/own-miller/backfires.jpg)
3. **He was one brown lump, and stiff.** Fewer strokes, larger and lighter panes, a loose ear of wheat that nods, and a
   cornflower blue neckerchief that flies behind him. [looks.jpg](../shots/own-miller/looks.jpg): before above, after below.
[fight.mp4](../shots/own-miller/fight.mp4): 15 seconds with the Tollcrab, by the decent bot.
**How often he beats each lord**, `npm run judge`, decent bot, 18 fights each. Each can be off by 25 points.

| lord               | won       | seconds  |
| ------------------ | --------- | -------- |
| Tollcrab           | 44% → 44% | 47 → 32  |
| Huffkin and Treble | 17% → 50% | 81 → 45  |
| Eiderdowager       | 17% → 33% | 72 → 56  |
| Tallboyar          | 50% → 39% | 47 → 42  |
| Hundredwight       | 56% → 56% | 67 → 53  |
| Bridegone          | 67% → 83% | 38 → 31  |
| Stenotaph          | 6% → 6%   | 106 → 99 |
| Nobody             | 56% → 72% | 74 → 58  |

**A poor one and the Eiderdowager:** 0 of 20 won in 95 s → 3 of 20 in 79 s. Shorter, but still long: others took 44 to 114 s, 65 on average (6 fights each).
**Much of this is the bot**, which never saw what a full smash is worth. Now it waits for it, and throws flour meanwhile. I didn't
measure the new bot with the old rules, so the table doesn't tell how much is whose.
**Tried and taken back:** a full smash of 2.7 instead of 2.2 times a blow. The poor fight took 71 s, but he won 56 of 84 against six other lords.
**Answers to lords:** tests show that flour stops a strike, and the answers at the Tallboyar, the Stenotaph and the scales. I did not
go through every attack of every lord. Worst left: the Stenotaph's stamp (3.4 hits a fight) and cross (2.4). He beats others too:
bellguard 1 of 8, warhorse 1 of 8, doorward 3 of 8. Against him the bot never rolls, which may be its own mistake.
**Shared files changed:** `src/sim/furniture/greatScales.ts` (what comes down near a pan presses it), `test/bot/bot.ts`, `tricks.ts` and
`plan.ts` (the trial of a trick goes on while the miller waits). The scales are one commit, the bot another.
**For a person to judge:** does it feel good to take a hit for a full stone, or is it too easy? Is flour in the face of a lord found by
oneself? The pause page has no room to tell it. Do the blue cloth and the brighter paint suit him?
**Left:** the poor Eiderdowager, the Stenotaph, a pose of his own as a hit goes into the stone, and the same 10 seconds without a picture of the hero.
**Proposed:** look whether the bot also cuts short the held blows of other heroes (`tryOut` in `test/bot/tricks.ts`). **For AGENTS.md:** nothing has to change.
