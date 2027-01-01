# The war horse, owned

![Above before, below now](../shots/own-warhorse/gallop-before-after.jpg)
Also [the heads knocked together](../shots/own-warhorse/heads-together.jpg) and [15 seconds against the pair](../shots/own-warhorse/pair.mp4).
Nobody has felt or heard any of this: only bots have played it.

**The three weakest things, mended, the worst first**
1. A charge through Huffkin and Treble did nothing: both blows were muffled. Now it knocks their heads together. They quarrel,
   both are open, and the horse comes back at them. They don't fall for it twice in a row.
2. At a gallop it was a chess piece on wheels. Now it gallops on all four legs, with a back, a cloth and an empty saddle.
   It also wheels, leaps and drops that way. At a stand it is as it was.
3. It had no answer of its own to the Tallboyar and the Hundredwight. Now its hooves in a leap answer what a plunge answers:
   a drawer that is about to shut, his grabbing cuff, Huffkin full of breath. A gallop that lands in the free pan of the
   scales throws the Hundredwight over, as a plunge does.

**How often it wins.** One life, bots, the same seeds. No number of the hero was changed.

| | decent: before | now | beginner: before | now |
| --- | --- | --- | --- | --- |
| Huffkin and Treble | 44% | 75% | 3% * | 20% * |
| Tallboyar | 69% | 63% | 13% | 38% |
| Hundredwight | 41% * | 52% * | 0% | 0% |
| Tollcrab | 56% * | 52% * | 0% | 0% |
| Eiderdowager | 38% | 38% | 0% | 0% |
| Long roofs | 50% | 63% | 19% | 13% |
| Record hall | 31% | 50% | 0% | 0% |
| Under the bed | 78% (9 fights) | 88% | not measured | 88% |

Stars are 64 fights, the others 16, where 12 points up or down are luck. Against the pair a beginner now loses 1.6 lives instead of
3.4; the beekeeper loses 4.5. So I didn't see that the beekeeper has it easy there. Of the 17 points, about 5 are the bot, which
now knows what a charge through both is worth.

**Shared files that I changed, each in a commit of its own or with its test**
- `foes/tallboyar.ts`: a plunge from just above his cuff now counts as the answer, for every hero.
- `furniture/greatScales.ts`: one line for the gallop. `test/bot/`: what the horse's charge and leap are worth.
- `scripts/film/`: `npm run film horse-moves horse-gallops horse-turns horse-pair horse-crab`.

**What a person has to judge:** whether the change from standing on two legs to running on four looks right; whether the quarrel is seen to come
from the charge; whether leaping over the cuff is now too easy; how the two heads sound.

**Left over**
- Beginners still never beat four of the lords. Three other heroes did no better against the two I compared (8 fights each).
- Long waits with nothing to hit: 6 seconds with the Tallboyar, 7 to 8 with the Hundredwight.
- I read the rules of the other lords and found none that refuse its blows, but tested its answers only for the four named above.
- A found weapon at a gallop was only looked at with the steeple.

**For AGENTS.md:** under "A hero": its glass may have a second figure in `other`, shown while `isNow` says so, as `warhorseOnFour.ts` does.
Its films go into a file of its own in `scripts/film/`. Under "A knack": a blow from above may be of the kind "plunge".
