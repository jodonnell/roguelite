# The Stenotaph, fought anew

## The fight, as a player lives through it

1. A gravestone with spectacles writes, and doesn't look up until I hit it. Then it leaps, and comes down where I stood.
2. It takes out a sheet: "Go on!" I do go on, and hit it as often as I can. Each blow flies to its pen as ink.
3. "And I quote!" Somebody of blue ink gets up where I stood. It looks like me, so I step away.
4. **It does to him all that I just did, blow by blow. "I wrote that?" He tips over, and I join in from the other side.**
5. He crosses me out with a large X, or rules a line through the hall: I jump the low one, and stay on the floor under the high one.
6. A third is gone. Now he writes, says "Not here!" and leaps off before it is read out. My echo beats the air.
7. But he always leaps to where I am. So I wait beside my own echo, get out from under him, and he lands in my blows.
8. If I hit him fast enough, he can't keep up: "Not so fast!", and all his sheets fly.
9. The last third: "Last chapter! Me!" He writes only of himself, and a blue gravestone does his leap again, just as he leaps.
10. I stand where he came down before. Both leap there, and crash in the air: "That was me!"

**What I tell a friend:** he wrote down how I beat him up, read it out, and it beat him up again. The one rule: what he writes is done again, to whoever stands there.

## Before, and now

The `player` bot, 108 fights each, 12 with each hero, as strong as the Debug page has it. 10% up or down may be chance.

|                                                | Before               | Now                        |
| ---------------------------------------------- | -------------------- | -------------------------- |
| Seconds (shortest, longest hero)               | 62 (29, 81)          | 63 (28, 85)                |
| Lives lost, and fights won                     | 0.7, 86%             | 0.7, 87%                   |
| Part of the time in which a blow counts        | 92%                  | 100%, also as a page turns |
| What he does; the most in a row                | 7 attacks; 2         | 4 attacks; 2               |
| Hands that only bounce, strike, stay away: won | 44%, 61%, 14%        | 18%, 44%, 11%              |

![Before: ink from all sides, marks on the floor and around the hero](../shots/boss-stenotaph/before.jpg)
![Now: he is quoted, drawn back to it, and leaps into himself](../shots/boss-stenotaph/now.jpg)

**Thrown out:** the mirrored page, the ink rain, the three lords that he read out, the red outline where he lands (it is a shadow now), and the blows that hung
in the air all the time. His health is 2600 (3300), his touch 10 (13), and your own echo takes 28 (12), as it is seen getting up 0.75 s before.
Each row of attacks ends with him out of breath. His wind-ups take 0.78 s or more. **Nothing he does stays on the floor:** each strike is gone in a quarter of a second.

## Still weak

- **Hands that only strike still win 44%** when as strong as the Debug page has them. With the gold that one has by then, `oneThing.test.ts` passes, unchanged.
- Foxglove (28 s) and magpie (37 s) are done too soon, as before. The grandmother wins only half of her fights, as before.
- The bot isn't taught to draw him back or to have him leap into himself. It happens to it about once a fight by chance.
- What he thinks of for somebody who beat him twice is still there, a little changed: the full stop now says all of his notes at once.
- Only bots have played this. I saw stills, and heard none of the sounds: a cough, a drone, and a pen that hurries. No browser test was run.

**See it:** `npm run film stenotaph-quotes stenotaph-back stenotaph-both`. Each shows one of the three pages with somebody who knows the answer.
