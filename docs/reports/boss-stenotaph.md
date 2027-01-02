# The Stenotaph, fought anew

## The fight, as a player lives through it
1. A gravestone with spectacles writes until I hit it. Then it leaps, and comes down where I stood.
2. It takes out a sheet: "Go on!" I do go on, and hit it as often as I can. Each blow flies to its pen as ink.
3. "And I quote!" Somebody of blue ink gets up where I stood. It looks like me, so I step away.
4. **It does to him all that I just did. "I wrote that?" He tips over, and I join in from the other side.**
5. He crosses me out with a large X, or rules a line through the hall: I jump the low one, and stay on the floor under the high one.
6. I stay at his feet and strike on through all that. He leans far back, and falls flat on me. Next time I step away, and he lies on his face.
7. A third is gone. Now he writes, says "Not here!" and leaps off. My echo beats the air.
8. But he always leaps to where I am. So I wait beside my echo, get out from under him, and he lands in my blows.
9. The last third: "Last chapter! Me!" A blue gravestone does his leap again, just as he leaps.
10. I stand where he came down before. Both leap there, and crash in the air: "That was me!"

**What I tell a friend:** he wrote down how I beat him up, read it out, and it beat him up again. The one rule: what he writes is done again, to whoever stands there.

## Before, and now: the `player` bot, 108 fights each, as strong as the Debug page has it
| 10% up or down may be chance                   | Before        | Now                        |
| ---------------------------------------------- | ------------- | -------------------------- |
| Seconds (shortest, longest hero)               | 62 (29, 81)   | 53 (30, 84)                |
| Lives lost, and fights won                     | 0.7, 86%      | 0.7, 86%                   |
| Part of the time in which a blow counts        | 92%           | 100%, also as a page turns |
| What he does; the most in a row                | 7 attacks; 2  | 5 attacks; 2               |
| Hands that only bounce, strike, stay away: won | 44%, 61%, 14% | 5%, 23%, 6%                |

![Before: ink from all sides, marks on the floor and around the hero](../shots/boss-stenotaph/before.jpg)
![Now: he is quoted, drawn back to it, leaps into himself, and falls flat](../shots/boss-stenotaph/now.jpg)

**Thrown out:** the mirrored page, the ink rain, the three lords that he read out, and the blows that hung in the air all the time. Health 2100 (3300), touch 10 (13), the fall 24, your own echo 28 (12).
**Standing there and striking** earns nothing: only his own book and a fall that missed have him reel, and an echo that you are in the way of doesn't get to him. `standing.test.ts` and `oneThing.test.ts` pass, unchanged.
**Nothing he does stays on the floor.** Each strike is gone in a quarter of a second. Wind-ups take 0.75 s or more.

## Still weak
- Foxglove (30 s) and magpie (36 s) are done too soon, as before. Magpie and war horse win the least now, 67%: before 83%.
- The bot isn't taught to draw him back or to have him leap into himself. That only happens to it by chance.
- His ideas for somebody who beat him twice are still there. The full stop now says all of his notes at once.
- Only bots have played this. I saw stills, heard none of the sounds, and ran no browser test.

**See it:** `npm run film stenotaph-quotes stenotaph-back stenotaph-both stenotaph-flop`.
