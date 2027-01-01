# The grandmother, by who owns her
Pictures before and after, and 15 seconds of a fight, are in `docs/shots/own-grandmother/`. Nobody has felt any of this yet:
I played her with bots and looked at films.
## The three weakest things, and what became of them
1. **Stepping back was never wrong.** Any step back made her next lunge a riposte. Now only a step out of a blow does, or out of a
   shot. Then her blade turns gold, two bells ring, and nothing gets her until she has answered or waited too long. The answer bites
   in full at any distance, half again as hard as before, and gives her the step back. A step back from nobody earns a plain lunge.
2. **Nobody was told that she can swing.** Now her card says so, and while up is held a seam shows where the thread would hold.
3. **Her best blow looked like any other.** The riposte has poses of its own: she coils, flies, and stretches out.
Also: V goes on from one of the pair to the other, so that she can sew both and have them crash.
## How often the "decent" bot beats each lord
12 fights each, on today's `main` without and with my changes. Less than about 30% apart may be chance.

| Lord | Won before | Won now | Lives lost before | Now |
| --- | --- | --- | --- | --- |
| Tollcrab | 17% | 42% | 1.7 | 1.3 |
| Huffkin and Treble | 75% | 25% | 0.5 | 1.5 |
| Eiderdowager | 8% | 25% | 2.0 | 2.1 |
| Tallboyar | 75% | 58% | 0.9 | 0.9 |
| Hundredwight | 58% | 25% | 0.8 | 1.3 |
| Bridegone | 75% | 58% | 0.8 | 0.9 |
| Stenotaph | 0% | 0% | 2.3 | 3.0 |
| Nobody | 42% | 33% | 1.1 | 2.2 |

**She is weaker on the whole: 33% instead of 44%.** At the pair and the Hundredwight that came out in each of several runs. Free ripostes kept stopping
the pair, and went through his iron all the time. In the same halls the bellguard wins 8% and 8%, the war horse 75% and 50%.
## What you have to judge
- Is it clear when a riposte is earned? A blow counts within 110 of where she stood, up to 24 steps after the step back.
- Is she too safe while the blade is gold? Is the pair too long now (66 seconds instead of 46)?
- Does the seam for the swing help, or is it in the way when one aims up at a foe?
## Changed in what others share
`test/bot/bot.ts` (two calls), `test/bot/plan.ts` (a later step back), `src/draw/shows/index.ts` (the window about her step is a fight now),
`scripts/film/warhorse.ts` (an export), `test/sim/weapons/wield.ts` (`stepOut`). The Soup Ladle serves only with an earned riposte.
## Left to do
- The Stenotaph: she never beats him, before or after. I didn't find out why.
- I didn't go through each attack of each lord by hand. Any strike or shot can be stepped out of and answered by the same rule.
- The bot doesn't swing, so no number says whether swinging is worth it.
- For AGENTS.md, under "A hero": how a bot plays it is in `test/bot/plan.ts` and `test/bot/<hero>.ts`. Teach it there before
  changing numbers, and then `npm run judge decent <hero> heroes attacks plain 4 <hall>` tells how often it wins.
