# The war horse, owned

![Above before, below now](../shots/own-warhorse/gallop-before-after.jpg)
Also [the heads knocked together](../shots/own-warhorse/heads-together.jpg) and [15 seconds against the pair](../shots/own-warhorse/pair.mp4).
Nobody has felt or heard any of this: only bots have played it.

**The three weakest things, mended, the worst first**

1. A charge through Huffkin and Treble did nothing: both blows were muffled. Now it knocks their heads together. They quarrel,
   both are open, and the horse comes back at them. They don't fall for it twice in a row.
2. At a gallop it was a chess piece on wheels. Now it gallops on all four legs, with a back, a cloth and an empty saddle.
 3. It had no answer of its own to the Tallboyar and the Hundredwight. Now its hooves in a leap answer what a plunge answers:
   a drawer that is about to shut, his grabbing cuff, Huffkin full of breath. A gallop that lands in the free pan of the
   scales throws the Hundredwight over, as a plunge does.

**How often it wins.** One life, bots, the same seeds. No number of the hero was changed.

|                    | decent: before | now   | beginner: before | now   |
| ------------------ | -------------- | ----- | ---------------- | ----- |
| Huffkin and Treble | 44%            | 75%   | 3% *             | 20% * |
| Tallboyar          | 69%            | 63%   | 13%              | 38%   |
| Hundredwight       | 41% *          | 52% * | 0%               | 0%    |
| Tollcrab           | 56% *          | 52% * | 0%               | 0%    |
| Eiderdowager       | 38%            | 38%   | 0%               | 0%    |
| Long roofs         | 50%            | 63%   | 19%              | 13%   |
| Record hall        | 31%            | 50%   | 0%               | 0%    |
| Under the bed      | 78% (9 fights) | 88%   | not measured     | 88%   |

Stars are 64 fights, the others 16, where 12 points up or down are luck. Against the pair a beginner now loses 1.6 lives, not 3.4; the
beekeeper loses 4.5, so for bots the beekeeper isn't easy there. 5 of the 17 points come from a bot that knows the charge.

**Shared files that I changed, and the rest**

- `foes/tallboyar.ts`: a plunge from just above his cuff now answers it, for every hero. `furniture/greatScales.ts`: the gallop.
- `test/bot/`: what its charge and leap are worth. `scripts/film/`: `npm run film horse-gallops horse-turns horse-pair`.
- **A person has to judge:** does going from two legs to four look right, is the quarrel seen to come from the charge, is leaping the cuff too easy?
- **Left over:** beginners still never beat four lords, and the Tallboyar and the Hundredwight still make it wait 6 to 8 seconds. Its
  answers are tested against four lords only.
- **For AGENTS.md:** a hero's glass may have a second figure in `other`, as `warhorseOnFour.ts`. A knack may hit as a "plunge".
