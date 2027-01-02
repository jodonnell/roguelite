# Huffkin and Dame Treble: standing there no longer wins

**Before.** I hit him, and a few blows later he is flat and dizzy. She leans over me, I go on, she topples too. They hit me for 5 or 6 now
and then, and it doesn't matter. They lie open for 4 of every 10 seconds.\
**Now.** I hit him, and he squats, goes red and throws himself on me, belly first. I go on, and she falls on me from the other side. Nobody is dizzy. I lose.
So I hit her twice and watch him: he jumps, I step aside, and he lands on _her_. They brawl, I hit both, and **I did that**.
![Above before, below now: the same player, who only swings](../shots/stand-duo/standing-before-now.jpg)
![He squats, he is up there, a red strip shows where he lands, he lands on her](../shots/stand-duo/belly-flop.jpg)

## The rules

1. Stay at the feet of one, and the other comes down right there; step away in time, and it hits its partner or lies flat.
2. What they throw can only be struck back from a distance.
3. Whoever has just hit you goes right on.

New is only his belly flop; hers is the fall she always had. Blows alone no longer knock them over, but all count in full at all times,
and two and a half times when one lies open (before: one and a half). Health and running into them are as before; dust, notes and waves cost 10, before 15 and 16.

## Measured, old and new fight on the same `main`

|                                                               | Before      | Now         |
| ------------------------------------------------------------- | ----------- | ----------- |
| Only swinging, 1.7 times the health, nine heroes              | 4 of 18 won | **2 of 18** |
| Bellguard, 146 health, 12.6 a blow: only swinging             | 5 of 8      | **0 of 8**  |
| The same, with a jump every two seconds                       | 7 of 8      | **1 of 8**  |
| `player` bot wins, plain health / 1.7 times (360 fights each) | 37% / 68%   | 44% / 71%   |
| Its won fights last (middle one), plain / 1.7 times           | 38 / 46 s   | 41 / 44 s   |
| One of them lies open to it                                   | 37%         | 33%         |

## Weak (see it: `npm run film duet-flop`)

- **For the bot with the Bellguard it got harder:** with 1.7 times the health it wins 12 of 40, before 20. Foxglove (37 to 31) and doorward (28 to 23) lose a little too;
  magpie, grandmother and war horse gain. With plain health the Bellguard wins 3 of 40, before 1.
- **A won fight is a little short of the 45 seconds asked for.** Foxglove and war horse are done in 20 to 30. Longer would mean more health.
- Few fights with eyes shut were played, so 2 of 18 may be 4 another time. The test allows 3.
- Nobody has heard the new sounds of the flop, only measured how loud they are. The browser tests were not run.
- `opening.test.ts` now waits up to 25 seconds for a lord to lie open, before 15: Huffkin himself does later, one of the two after about 6.
