# The doorward, made his own
His door now comes when he calls it, sends back what is thrown at it, and is under his feet when he drops. Only bots have played this: **nobody has felt it, and nobody has heard it.**
Before and after: `docs/shots/own-doorward/`, with 15 seconds of a fight in `fight.mp4`. `npm run film ward-` films him against each lord.

**The three weakest things, and what was done**
1. His door stood where the fight no longer was, and without it he had nothing to strike with. Now, if he **holds** the key of a blow after a slam, the door flies
   to him, through walls and over whoever is between them. Where he runs to says whom it hits. A tap slams it where it stands, as before.
2. With the door out he had no answer to what is thrown, nor one from above. Now a slam sends back what it meets, a standing door keeps out noise and draughts,
   and down and a blow in the air puts the door under his feet and he comes down on it. What had wound it up is lost by that.
3. The hatch did little to lords. Now its leaves clap shut on whoever is too heavy to fly, and he goes up like a cork into whoever hangs over him.

His eyes are also lamps in the dark under his brows now, so that his face can be read from afar, like that of the bellguard.

**How often bots win with him,** in 18 fights with each lord, so 10% more or less is chance. In the row "bot" it had learned to play him, with no rule changed.
| | Tollcrab | the pair | Eiderdowager | Tallboyar | Hundredwight | Bridegone | Stenotaph | secret lord |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | 67% | 28% | 6% | 67% | 6% | 28% | 17% | 72% |
| bot | 78% | 22% | 17% | 78% | 33% | 72% | 33% | 100% |
| after | 78% | 44% | 17% | 83% | 44% | 67% | 72% | 100% |
| seconds without a blow, before and after | 3.9, 3.0 | 6.1, 5.0 | 5.9, 4.0 | 7.5, 5.8 | 13.1, 9.7 | 5.8, 3.4 | 8.4, 5.2 | 8.2, 3.8 |

- Much of it was the bot. It learned once more after the row "bot", not to stay out without his door for nothing, which helped most with the pair and the
  Stenotaph. So the last row is not the new rules alone.
- The Eiderdowager stays his hardest. He loses 1.9 lives there instead of 2.7, and is about level with the others: all heroes together win 23%.
- The secret lord is too easy for him: in an earlier round all heroes won 53%, and he 89%. I changed no numbers for that.

**Shared files that I changed,** each in a small commit: `src/sim/furniture/greatScales.ts` (a slam in the free pan throws the Hundredwight), `test/bot/` (how
to play him), `scripts/film/scenes.ts`. Two tests of his changed, as holding the key and a blow downwards in the air do something else now.

**For a person to judge**
- Is holding the key to call the door found without being told, and does it feel like hauling or like waiting?
- Does he lose his wound-up door by mistake when he only wanted to drop with a blow?
- The new sounds (the door coming and standing, the clap, the cork, what is sent back), and his eyes: lamps, or too much like the bellguard?

**Left:** the honk of the Eiderdowager (1.1 hits in a fight), the Stenotaph's stamp (1.4), the bellows' puffs (1.2), the secret lord. I did not try each
attack of each lord one by one, so I can't promise that he has an answer to all.
**For AGENTS.md:** under "A knack": "A bot plays a knack by stepping the real one in its thoughts: see `test/bot/doorward.ts`. Teach it before you change a
number, and film the hero against each lord as `scripts/film/doorward.ts` does."
