# The beekeeper, owned
![Above before, below now: a foe strikes at her](../shots/own-beekeeper/answer-before-after.jpg)
Also [her looks before and after](../shots/own-beekeeper/looks-before-after.jpg) and [15 seconds against the Tollcrab](../shots/own-beekeeper/fight.mp4).
Nobody has felt or heard any of this: only bots have played it.

**The three weakest things, mended**
1. Bees sent from afar did her work. Now a bee only counts where she has dabbed honey, and that is done from near. On anybody
   else it bites once, stops nobody, and lies at his feet. Bees hear her from 280 instead of 360 away.
2. She had no answer to a lord: her bees took the blow and fell. Now, with honey on him and three bees at home, they go for
   him as one. Then they tumble on past him, and she has to get by him to fetch them. The comb glows brighter while it is ready.
3. She was pale and stiff, with tiny bees. Now: a gold hat, a blue veil that flows, a dark face, bigger bees, two new sounds.

**How often she wins.** One life, 12 fights each: up to 25 points up or down are luck. "Off" strikes and steps back out of reach.

|                    | near: before | now             | lives lost   | off: before | now             |
| ------------------ | ------------ | --------------- | ------------ | ----------- | --------------- |
| Tollcrab           | 25%          | 33% (43% of 30) | 2.2, now 1.4 | 17%         | 75% (53% of 30) |
| Huffkin and Treble | 8%           | 25%             | 2.4, now 2.0 | 25%         | 17%             |
| Eiderdowager       | 17%          | 33%             | 1.8, now 1.2 | 42%         | 8%              |
| Tallboyar          | 33%          | 17%             | 1.3, now 1.3 | 17%         | 0%              |
| Hundredwight       | 42%          | 25%             | 1.2, now 1.5 | 25%         | 33%             |
| Long roofs         | 25%          | 42%             | 1.4, now 0.9 | 33%         | 17%             |
| Record hall        | 0%           | 17%             | 2.7, now 2.5 | 0%          | 0%              |
| Under the bed      | 17%          | 33%             | 1.9, now 1.4 | 17%         | 33%             |

- All together: near 21%, now 28%; off 22%, now 23%. That may be luck, and part of it is the bot, which learned what honey and fallen
  bees are worth. Near she loses a fifth fewer lives. Hands that only stay away never win, before or after (3 fights each). Her longest wait at
  Nobody is 10 s instead of 16 s (you had 18 s), still the longest of all.
- In halls 53% of foes fall without having struck, before 60%. She loses 0.29 lives in one instead of 0.23.
- With honey on him, her bees strike back at nearly each attack of all eight lords. Not seen yet: at Nobody's shove, what Bridegone drops, the Stenotaph's clapper.

**Shared files that I changed**
- `stats.ts`, `nimbleWrists.ts`: a stat `beeRest`. Nimble Wrists shortens the rest between bees, and every second time its picture shows her.
- `upgrades/demos/` (a demo may have a `next`), `shows/index.ts`, `scripts/halls.mjs` (takes a hero), `scripts/film/` (`bees-...`), `test/bot/`.

**What a person has to judge:** whether one finds out that honey comes first; whether fetching bees is fun, and whether they are seen; the two sounds; whether striking and stepping back is too good at the Tollcrab.\
**For AGENTS.md:** under "An upgrade": "Try it with every hero, as not all of them swing. Its demo may have a `next`, for one who uses it differently."\
**Left over:** the wait at Nobody; the Tallboyar and the Hundredwight, where she got no better; more fights for surer numbers; making bees that lie there easier to see.
