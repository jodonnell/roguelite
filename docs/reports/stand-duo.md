# Huffkin and Dame Treble: standing there no longer wins

**Before.** I hit him, and a few blows later he is flat and dizzy. She leans over me, I go on, she topples too. They hit me for 5 or 6 now
and then, and it doesn't matter. They lie open for a third of the time.\
**Now.** I hit him, and he squats, goes red and throws himself on me, belly first. I go on, and she falls on me from the other side. Nobody is dizzy. I lose.
So I hit her twice and watch him: he jumps, I step aside, and he lands on _her_. They brawl, I hit both, and **I did that**.
![Above before, below now: the same player, who only swings](../shots/stand-duo/standing-before-now.jpg)
![He squats, he is up there, a red strip shows where he lands, he lands on her](../shots/stand-duo/belly-flop.jpg)

## The rules

1. Stay at the feet of one, and the other comes down right there; step away in time, and it hits its partner or lies flat.
2. What they throw can only be struck back from a distance.
3. Whoever has just hit you goes right on.

New is only his belly flop; hers is the fall she always had. Blows alone no longer knock them over, but all count in full at all times,
and two and a quarter times when one lies open (before: one and a half). Health and running into them are as before; dust, notes and waves cost 10, before 15 and 16.

## Measured, old and new fight on the same `main`

|                                                               | Before      | Now         |
| ------------------------------------------------------------- | ----------- | ----------- |
| Only swinging, 1.7 times the health, nine heroes              | 4 of 18 won | **1 of 18** |
| Bellguard, 146 health, 12.6 a blow: only swinging             | 21 of 48    | **0 of 48** |
| The same, with a jump every two seconds                       | 27 of 48    | **5 of 48** |
| `player` bot wins, plain health / 1.7 times (360 fights each) | 43% / 71%   | 47% / 70%   |
| Its won fights last (middle one), plain / 1.7 times           | 46 / 49 s   | 41 / 45 s   |
| One of them lies open to it                                   | 37%         | 34%         |

## Weak (see it: `npm run film duet-flop`)

- **For the bot with the Bellguard it got harder:** with 1.7 times the health it wins 11 of 40, before 17. The doorward loses a little too
  (20, before 24); the war horse and the grandmother gain. With plain health the Bellguard hardly ever won, and doesn't now: 1 of 40, before 5.
- **Won fights with plain health are a little short of the 45 seconds asked for.** Foxglove and war horse are done in 25. Longer would mean more health.
- Which hands win by swinging is partly luck: the first 8 fights with jumps were 1 of 8 won, and 2 of 8 with a hardly different number; of all 48 it is one in ten.
- Nobody has heard the new sounds of the flop, only measured how loud they are. The browser tests were not run.
- `opening.test.ts` now waits up to 25 seconds for a lord to lie open, before 15: Huffkin himself does later, one of the two after about 6.
- All three dull bosses are mended, so `standing.test.ts` has no list of exceptions any more.
